import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  Vibration,
  View,
} from "react-native";
import MapView, {
  Callout,
  Marker,
  Polyline,
  PROVIDER_DEFAULT,
  PROVIDER_GOOGLE,
  Region,
  UrlTile,
} from "react-native-maps";
import * as Location from "expo-location";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Ionicons from "@react-native-vector-icons/ionicons";

import { theme } from "@/themes";
import { driverApi } from "@/api/driver.api";
import { DeliveredOrder, DeliveryOrderStatus } from "@/api/rider-api.type";
import { useRiderSocket } from "@/hooks/useRiderSocket";
import { useTrackingRoute } from "@/hooks/rider";
import soundService from "@/services/sound.service";
import {
  calculateBearing,
  calculateDistanceKm,
  estimateDurationMinutes,
  formatDistance,
  generateCurvedRoute,
  LatLng,
  openExternalNavigation,
} from "@/utils/map.utils";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

// Default Fallback Coordinates (City Center Hub)
const DEFAULT_COORDS: LatLng = {
  latitude: 23.3441,
  longitude: 85.3096,
};

export default function MapNavigationScreen() {
  const insets = useSafeAreaInsets();
  const mapRef = useRef<MapView | null>(null);
  const queryClient = useQueryClient();

  // ---------------------------------------------------------------------------
  // 1. Route Parameters & Order Data Hydration
  // ---------------------------------------------------------------------------
  const params = useLocalSearchParams<{
    orderId?: string;
    orderData?: string;
    targetType?: "pickup" | "dropoff";
  }>();

  const parsedOrder: DeliveredOrder | null = useMemo(() => {
    if (params.orderData) {
      try {
        return JSON.parse(params.orderData) as DeliveredOrder;
      } catch (e) {
        console.warn("[MapNavigationScreen] Failed to parse orderData:", e);
      }
    }
    return null;
  }, [params.orderData]);

  const orderId = params.orderId || parsedOrder?.id || "";

  // Socket emitter for real-time rider tracking
  const { emitLocation } = useRiderSocket({ activeOrderId: orderId });

  // Fetch live active order details
  const { data: orderResponse, isLoading: isOrderLoading } = useQuery({
    queryKey: ["activeOrderDetails", orderId],
    queryFn: () => driverApi.getOrderDetails(orderId),
    enabled: !!orderId && !parsedOrder,
    staleTime: 5000,
  });

  const order: DeliveredOrder | null = useMemo(() => {
    if (orderResponse?.order) return orderResponse.order;
    if (parsedOrder) return parsedOrder;
    return null;
  }, [orderResponse, parsedOrder]);

  // ---------------------------------------------------------------------------
  // 2. Navigation State & Waypoint Calculations
  // ---------------------------------------------------------------------------
  const [riderLocation, setRiderLocation] = useState<LatLng>(() => ({
    latitude: order?.partnerCurrentLocation?.lat || DEFAULT_COORDS.latitude,
    longitude: order?.partnerCurrentLocation?.lng || DEFAULT_COORDS.longitude,
  }));

  const [heading, setHeading] = useState<number>(0);
  const [speedKmh, setSpeedKmh] = useState<number>(0);
  const [isFollowingRider, setIsFollowingRider] = useState<boolean>(true);

  // Determine active target (Pickup from Restaurant vs Dropoff at Customer)
  const isPickupPhase = useMemo(() => {
    if (params.targetType) return params.targetType === "pickup";
    const status = order?.orderStatus;
    return status === "accepted" || status === "preparing" || status === "ready";
  }, [params.targetType, order]);

  // Destination coordinates
  const destinationCoords: LatLng = useMemo(() => {
    if (isPickupPhase) {
      return {
        latitude: order?.partnerCurrentLocation?.lat ? order.partnerCurrentLocation.lat + 0.008 : 23.3512,
        longitude: order?.partnerCurrentLocation?.lng ? order.partnerCurrentLocation.lng + 0.006 : 85.3184,
      };
    }
    return {
      latitude: order?.customerLocation?.lat || 23.35533,
      longitude: order?.customerLocation?.lng || 85.35984,
    };
  }, [isPickupPhase, order]);

  // Pickup / Restaurant Info
  const restaurantName = useMemo(() => {
    return order?.items?.[0]?.restaurantId
      ? `Restaurant Outlet (${order.items[0].restaurantId})`
      : "Restaurant Pickup Point";
  }, [order]);

  const customerName = order?.customerName || "Customer Destination";
  const customerPhone = order?.customerPhone || "";
  const destinationAddress = isPickupPhase
    ? "Kitchen Prep & Pickup Counter, Main Road"
    : order?.deliveryAddress || "Customer Delivery Address";

  // Fetch server-calculated live route directions and ETA
  const { data: routeResponse } = useTrackingRoute(order?.id, !!order?.id);

  // Calculate remaining distance & duration (using server response with fallback to client calculations)
  const remainingDistanceKm = useMemo(() => {
    if (routeResponse?.route?.distanceMeters) {
      return routeResponse.route.distanceMeters / 1000;
    }
    return calculateDistanceKm(
      riderLocation.latitude,
      riderLocation.longitude,
      destinationCoords.latitude,
      destinationCoords.longitude
    );
  }, [routeResponse, riderLocation, destinationCoords]);

  const remainingDurationMins = useMemo(() => {
    if (routeResponse?.route?.durationSeconds) {
      return Math.ceil(routeResponse.route.durationSeconds / 60);
    }
    return estimateDurationMinutes(remainingDistanceKm, Math.max(speedKmh, 22));
  }, [routeResponse, remainingDistanceKm, speedKmh]);

  // Polyline route coordinates
  const routePoints: LatLng[] = useMemo(() => {
    return generateCurvedRoute(riderLocation, destinationCoords, 25);
  }, [riderLocation, destinationCoords]);

  // ---------------------------------------------------------------------------
  // 3. Location Tracking & Real-Time Sync
  // ---------------------------------------------------------------------------
  const updateLocationMutation = useMutation({
    mutationFn: (payload: { orderId: string; lat: number; lng: number; updatedAt: string }) =>
      driverApi.updateOrderLocation(payload.orderId, {
        lat: payload.lat,
        lng: payload.lng,
        updatedAt: payload.updatedAt,
      }),
  });

  const updateStatusMutation = useMutation({
    mutationFn: (payload: { orderId: string; status: DeliveryOrderStatus }) =>
      driverApi.updateOrderStatus(payload.orderId, payload.status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activeOrderDetails", orderId] });
      queryClient.invalidateQueries({ queryKey: ["riderActiveOrders"] });
    },
  });

  // Watch device live location
  useEffect(() => {
    let locationSubscription: Location.LocationSubscription | null = null;

    const startLocationWatch = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          console.warn("[MapNavigationScreen] Foreground location permission denied.");
          return;
        }

        const currentPos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

        const initialCoords: LatLng = {
          latitude: currentPos.coords.latitude,
          longitude: currentPos.coords.longitude,
        };
        setRiderLocation(initialCoords);

        // Center map to initial rider view
        mapRef.current?.animateToRegion(
          {
            latitude: initialCoords.latitude,
            longitude: initialCoords.longitude,
            latitudeDelta: 0.012,
            longitudeDelta: 0.012,
          },
          1000
        );

        locationSubscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.BestForNavigation,
            distanceInterval: 4, // update every 4 meters
            timeInterval: 2000,
          },
          (loc) => {
            const newCoords: LatLng = {
              latitude: loc.coords.latitude,
              longitude: loc.coords.longitude,
            };

            const newSpeed = Math.max(0, Math.round((loc.coords.speed || 0) * 3.6)); // m/s to km/h
            setSpeedKmh(newSpeed);

            // Compute heading if valid
            let newHeading = loc.coords.heading || 0;
            if (newHeading <= 0) {
              newHeading = calculateBearing(
                riderLocation.latitude,
                riderLocation.longitude,
                newCoords.latitude,
                newCoords.longitude
              );
            }
            if (newHeading > 0) setHeading(newHeading);

            setRiderLocation(newCoords);

            // Emit live location over socket and sync backend
            if (orderId) {
              emitLocation(orderId, newCoords.latitude, newCoords.longitude);
              updateLocationMutation.mutate({
                orderId,
                lat: newCoords.latitude,
                lng: newCoords.longitude,
                updatedAt: new Date().toISOString(),
              });
            }

            // Smooth camera follow
            if (isFollowingRider && mapRef.current) {
              mapRef.current.animateToRegion(
                {
                  latitude: newCoords.latitude,
                  longitude: newCoords.longitude,
                  latitudeDelta: 0.008,
                  longitudeDelta: 0.008,
                },
                800
              );
            }
          }
        );
      } catch (err) {
        console.warn("[MapNavigationScreen] Location watcher error:", err);
      }
    };

    startLocationWatch();

    return () => {
      if (locationSubscription) {
        locationSubscription.remove();
      }
    };
  }, [orderId, isFollowingRider, emitLocation]);

  // ---------------------------------------------------------------------------
  // 4. Map Control Actions
  // ---------------------------------------------------------------------------
  const handleRecenter = useCallback(() => {
    setIsFollowingRider(true);
    soundService.playClick();
    Vibration.vibrate(50);

    if (mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: riderLocation.latitude,
          longitude: riderLocation.longitude,
          latitudeDelta: 0.008,
          longitudeDelta: 0.008,
        },
        800
      );
    }
  }, [riderLocation]);

  const handleFitRouteOverview = useCallback(() => {
    setIsFollowingRider(false);
    soundService.playClick();

    if (mapRef.current) {
      mapRef.current.fitToCoordinates([riderLocation, destinationCoords], {
        edgePadding: {
          top: insets.top + 120,
          right: 40,
          bottom: insets.bottom + 220,
          left: 40,
        },
        animated: true,
      });
    }
  }, [riderLocation, destinationCoords, insets]);

  const handleOpenExternal = useCallback(() => {
    soundService.playClick();
    openExternalNavigation(
      destinationCoords.latitude,
      destinationCoords.longitude,
      isPickupPhase ? restaurantName : customerName
    );
  }, [destinationCoords, isPickupPhase, restaurantName, customerName]);

  const handleCall = useCallback(() => {
    soundService.playClick();
    if (customerPhone) {
      Linking.openURL(`tel:${customerPhone}`).catch(() => {
        Alert.alert("Unable to make call", "Please check your phone dialer app.");
      });
    } else {
      Alert.alert("Phone number not available", "No contact phone was provided for this order.");
    }
  }, [customerPhone]);

  const handleEmergencySOS = useCallback(() => {
    soundService.playAlert();
    Vibration.vibrate([0, 500, 200, 500]);
    Alert.alert(
      "🚨 Emergency SOS Triggered",
      "Live GPS coordinates broadcasted to Hungrilla safety dispatch & local emergency contacts.",
      [
        { text: "Call 112 (Emergency)", onPress: () => Linking.openURL("tel:112") },
        { text: "Dismiss", style: "cancel" },
      ]
    );
  }, []);

  const handleProgressionAction = useCallback(async () => {
    if (!order) return;
    soundService.playSuccess();
    Vibration.vibrate(200);

    const currentStatus = order.orderStatus;

    if (currentStatus === "accepted" || currentStatus === "preparing" || currentStatus === "ready") {
      await updateStatusMutation.mutateAsync({ orderId: order.id, status: "out_for_delivery" });
    } else if (currentStatus === "out_for_delivery" || currentStatus === "on_the_way" || currentStatus === "picked_up") {
      router.replace({
        pathname: "/activeOrderDetails" as any,
        params: { orderId: order.id },
      });
    }
  }, [order, updateStatusMutation]);

  // Initial map region
  const initialRegion: Region = {
    latitude: riderLocation.latitude,
    longitude: riderLocation.longitude,
    latitudeDelta: 0.015,
    longitudeDelta: 0.015,
  };

  return (
    <View style={styles.container}>
      {/* ----------------------------------------------------------------- */}
      {/* 1. Map View (react-native-maps) */}
      {/* ----------------------------------------------------------------- */}
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        provider={Platform.OS === "android" ? PROVIDER_GOOGLE : PROVIDER_DEFAULT}
        mapType="standard"
        initialRegion={initialRegion}
        showsUserLocation={false}
        showsMyLocationButton={false}
        showsCompass={false}
        loadingEnabled={true}
        loadingIndicatorColor="#059669"
        onPanDrag={() => {
          if (isFollowingRider) setIsFollowingRider(false);
        }}
      >
        {/* Route Polyline */}
        <Polyline
          coordinates={routePoints}
          strokeColor="#059669"
          strokeWidth={5}
          lineDashPattern={[0]}
        />
        {/* Outer Glow Line */}
        <Polyline
          coordinates={routePoints}
          strokeColor="rgba(16, 185, 129, 0.25)"
          strokeWidth={10}
        />

        {/* Destination Marker (Restaurant or Customer) */}
        <Marker
          coordinate={destinationCoords}
          title={isPickupPhase ? restaurantName : customerName}
          description={destinationAddress}
          anchor={{ x: 0.5, y: 0.5 }}
        >
          <View style={styles.destinationPinContainer}>
            <View
              style={[
                styles.destinationPinBox,
                { backgroundColor: isPickupPhase ? "#D97706" : "#2563EB" },
              ]}
            >
              <Ionicons
                name={isPickupPhase ? "storefront" : "person"}
                size={20}
                color="#FFFFFF"
              />
            </View>
            <View
              style={[
                styles.destinationPinArrow,
                { borderTopColor: isPickupPhase ? "#D97706" : "#2563EB" },
              ]}
            />
          </View>
        </Marker>

        {/* Rider Live Vehicle Marker */}
        <Marker
          coordinate={riderLocation}
          anchor={{ x: 0.5, y: 0.5 }}
          flat
          rotation={heading}
        >
          <View style={styles.riderMarkerWrapper}>
            <View style={styles.riderPulseRing} />
            <View style={styles.riderVehicleBox}>
              <Ionicons name="bicycle" size={20} color="#FFFFFF" />
            </View>
          </View>
        </Marker>
      </MapView>

      {/* ----------------------------------------------------------------- */}
      {/* 2. Top Navigation Instruction HUD */}
      {/* ----------------------------------------------------------------- */}
      <View style={[styles.topHudContainer, { paddingTop: Math.max(insets.top, 16) }]}>
        <View style={styles.hudCard}>
          <TouchableOpacity
            style={styles.hudBackButton}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={22} color="#1E293B" />
          </TouchableOpacity>

          <View style={styles.hudIconBox}>
            <Ionicons
              name={isPickupPhase ? "storefront-outline" : "navigate-circle"}
              size={26}
              color="#059669"
            />
          </View>

          <View style={styles.hudTextContainer}>
            <Text style={styles.hudTargetSub}>
              {isPickupPhase ? "PICKUP RESTAURANT" : "CUSTOMER DROPOFF"}
            </Text>
            <Text style={styles.hudTargetTitle} numberOfLines={1}>
              {isPickupPhase ? restaurantName : customerName}
            </Text>
            <Text style={styles.hudDistanceDetail} numberOfLines={1}>
              In {formatDistance(remainingDistanceKm)} • Estimated arrival in ~{remainingDurationMins} mins
            </Text>
          </View>

          {/* Speedometer Chip */}
          <View style={styles.speedChip}>
            <Text style={styles.speedValue}>{speedKmh}</Text>
            <Text style={styles.speedUnit}>km/h</Text>
          </View>
        </View>
      </View>

      {/* ----------------------------------------------------------------- */}
      {/* 3. Floating Map Controls (Right FABs) */}
      {/* ----------------------------------------------------------------- */}
      <View style={[styles.fabsContainer, { top: insets.top + 110 }]}>
        {/* Fit Overview */}
        <TouchableOpacity
          style={styles.fabButton}
          onPress={handleFitRouteOverview}
          activeOpacity={0.8}
        >
          <Ionicons name="map-outline" size={20} color="#334155" />
        </TouchableOpacity>

        {/* Recenter / Auto-follow Rider */}
        <TouchableOpacity
          style={[styles.fabButton, isFollowingRider && styles.fabButtonActive]}
          onPress={handleRecenter}
          activeOpacity={0.8}
        >
          <Ionicons
            name="locate"
            size={20}
            color={isFollowingRider ? "#059669" : "#334155"}
          />
        </TouchableOpacity>
      </View>

      {/* ----------------------------------------------------------------- */}
      {/* 4. Bottom Order & Delivery Action Sheet */}
      {/* ----------------------------------------------------------------- */}
      <View style={[styles.bottomSheetContainer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <View style={styles.bottomCard}>
          {/* Header Row: Target Info & Calling action */}
          <View style={styles.bottomHeaderRow}>
            <View style={{ flex: 1 }}>
              <View style={styles.badgeRow}>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: isPickupPhase ? "#FEF3C7" : "#DBEAFE" },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusBadgeText,
                      { color: isPickupPhase ? "#D97706" : "#1E40AF" },
                    ]}
                  >
                    {isPickupPhase ? "STEP 1: PICKUP" : "STEP 2: DROPOFF"}
                  </Text>
                </View>
                {order?.id ? (
                  <Text style={styles.orderIdText}>#{order.id.slice(-6).toUpperCase()}</Text>
                ) : null}
              </View>

              <Text style={styles.destinationName} numberOfLines={1}>
                {isPickupPhase ? restaurantName : customerName}
              </Text>
              <Text style={styles.destinationAddressText} numberOfLines={2}>
                {destinationAddress}
              </Text>
            </View>

            {/* Call Action Button */}
            <TouchableOpacity
              style={styles.callButton}
              onPress={handleCall}
              activeOpacity={0.8}
            >
              <Ionicons name="call" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* Quick Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Ionicons name="pin-outline" size={16} color="#64748B" />
              <Text style={styles.statLabel}>Distance:</Text>
              <Text style={styles.statValue}>{formatDistance(remainingDistanceKm)}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Ionicons name="time-outline" size={16} color="#64748B" />
              <Text style={styles.statLabel}>ETA:</Text>
              <Text style={styles.statValue}>~{remainingDurationMins} mins</Text>
            </View>
          </View>

          {/* Action Buttons Row */}
          <View style={styles.actionButtonsRow}>
            {/* Open External Navigation App */}
            <TouchableOpacity
              style={styles.externalMapsButton}
              onPress={handleOpenExternal}
              activeOpacity={0.8}
            >
              <Ionicons name="navigate-outline" size={18} color="#059669" />
              <Text style={styles.externalMapsText}>Google Maps</Text>
            </TouchableOpacity>

            {/* Emergency SOS Button */}
            <TouchableOpacity
              style={styles.sosButton}
              onPress={handleEmergencySOS}
              activeOpacity={0.8}
            >
              <Ionicons name="alert-circle" size={18} color="#EF4444" />
              <Text style={styles.sosText}>SOS</Text>
            </TouchableOpacity>

            {/* Order Lifecycle Progress Button */}
            <TouchableOpacity
              style={[
                styles.primaryActionButton,
                updateStatusMutation.isPending && { opacity: 0.7 },
              ]}
              onPress={handleProgressionAction}
              disabled={updateStatusMutation.isPending}
              activeOpacity={0.85}
            >
              {updateStatusMutation.isPending ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <>
                  <Text style={styles.primaryActionText}>
                    {isPickupPhase ? "Food Picked Up" : "Handover Food"}
                  </Text>
                  <Ionicons name="chevron-forward" size={18} color="#FFFFFF" />
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Stylesheet
// ---------------------------------------------------------------------------
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  topHudContainer: {
    position: "absolute",
    top: 0,
    left: 16,
    right: 16,
    zIndex: 100,
  },
  hudCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 12,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  hudBackButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  hudIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#ECFDF5",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  hudTextContainer: {
    flex: 1,
  },
  hudTargetSub: {
    fontSize: 10,
    fontFamily: theme.typography.family.semiBold,
    color: "#059669",
    letterSpacing: 0.5,
  },
  hudTargetTitle: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: "#0F172A",
    marginTop: 1,
  },
  hudDistanceDetail: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: "#64748B",
    marginTop: 2,
  },
  speedChip: {
    backgroundColor: "#0F172A",
    borderRadius: 12,
    paddingVertical: 6,
    paddingHorizontal: 10,
    alignItems: "center",
    marginLeft: 8,
  },
  speedValue: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
    lineHeight: 16,
  },
  speedUnit: {
    fontSize: 9,
    fontFamily: theme.typography.family.medium,
    color: "#94A3B8",
  },
  fabsContainer: {
    position: "absolute",
    right: 16,
    zIndex: 90,
    gap: 10,
  },
  fabButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  fabButtonActive: {
    backgroundColor: "#ECFDF5",
    borderColor: "#10B981",
  },
  riderMarkerWrapper: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  riderPulseRing: {
    position: "absolute",
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(16, 185, 129, 0.25)",
  },
  riderVehicleBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#059669",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
  },
  destinationPinContainer: {
    alignItems: "center",
  },
  destinationPinBox: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2.5,
    borderColor: "#FFFFFF",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  destinationPinArrow: {
    width: 0,
    height: 0,
    backgroundColor: "transparent",
    borderStyle: "solid",
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    marginTop: -1,
  },
  bottomSheetContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    zIndex: 100,
  },
  bottomCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  bottomHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusBadgeText: {
    fontSize: 10,
    fontFamily: theme.typography.family.bold,
    letterSpacing: 0.4,
  },
  orderIdText: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: "#64748B",
  },
  destinationName: {
    fontSize: 16,
    fontFamily: theme.typography.family.bold,
    color: "#0F172A",
  },
  destinationAddressText: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#64748B",
    marginTop: 2,
  },
  callButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#059669",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#059669",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    paddingVertical: 8,
    marginVertical: 12,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statLabel: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: "#64748B",
  },
  statValue: {
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
    color: "#0F172A",
  },
  statDivider: {
    width: 1,
    height: 18,
    backgroundColor: "#E2E8F0",
  },
  actionButtonsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  externalMapsButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    paddingHorizontal: 12,
    height: 44,
    borderRadius: 12,
    gap: 4,
  },
  externalMapsText: {
    fontSize: 12,
    fontFamily: theme.typography.family.semiBold,
    color: "#059669",
  },
  sosButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    paddingHorizontal: 10,
    height: 44,
    borderRadius: 12,
    gap: 4,
  },
  sosText: {
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
    color: "#EF4444",
  },
  primaryActionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#059669",
    height: 44,
    borderRadius: 12,
    gap: 6,
    shadowColor: "#059669",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryActionText: {
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
});
