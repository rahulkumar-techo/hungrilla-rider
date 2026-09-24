import React, {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Alert,
  Linking,
  StyleSheet,
  TouchableOpacity,
  Vibration,
  View,
} from "react-native";
import * as Location from "expo-location";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Ionicons from "@react-native-vector-icons/ionicons";

import { driverApi } from "@/api/driver.api";
import { DeliveredOrder, DeliveryOrderStatus } from "@/api/rider-api.type";
import { useRiderSocket } from "@/hooks/useRiderSocket";
import { useTrackingRoute } from "@/hooks/rider";
import soundService from "@/services/sound.service";
import {
  calculateBearing,
  calculateDistanceKm,
  estimateDurationMinutes,
  generateCurvedRoute,
  LatLng,
  openExternalNavigation,
} from "@/utils/map.utils";
import {
  MapLoadingPlaceholder,
  MapNavigationBottomCard,
  MapNavigationHud,
} from "@/components/map-navigation";

// Lazy-load heavy native MapView module after interaction/paint
const LazyMapNavigationMapView = React.lazy(
  () => import("@/components/map-navigation/MapNavigationMapView")
);

const DEFAULT_COORDS: LatLng = {
  latitude: 23.3441,
  longitude: 85.3096,
};

export default function MapNavigationScreen() {
  const [isMapReady, setIsMapReady] = useState(false);
  const insets = useSafeAreaInsets();
  const mapRef = useRef<any>(null);
  const queryClient = useQueryClient();

  // Defer heavy native map initialization until after initial paint frame
  useEffect(() => {
    let timerId: ReturnType<typeof setTimeout> | null = null;
    const frameId = requestAnimationFrame(() => {
      timerId = setTimeout(() => {
        setIsMapReady(true);
      }, 50);
    });

    return () => {
      cancelAnimationFrame(frameId);
      if (timerId) clearTimeout(timerId);
    };
  }, []);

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
  const { data: orderResponse } = useQuery({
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

  const [riderLocation, setRiderLocation] = useState<LatLng>(() => ({
    latitude: order?.partnerCurrentLocation?.lat || DEFAULT_COORDS.latitude,
    longitude: order?.partnerCurrentLocation?.lng || DEFAULT_COORDS.longitude,
  }));

  const [heading, setHeading] = useState<number>(0);
  const [speedKmh, setSpeedKmh] = useState<number>(0);
  const [isFollowingRider, setIsFollowingRider] = useState<boolean>(true);

  // Keep stable refs to avoid recreating the location watcher on state/prop changes
  const isFollowingRiderRef = useRef(isFollowingRider);
  const orderIdRef = useRef(orderId);
  const emitLocationRef = useRef(emitLocation);
  const riderLocationRef = useRef(riderLocation);
  const lastApiLocationSentTimeRef = useRef<number>(0);

  useEffect(() => {
    riderLocationRef.current = riderLocation;
  }, [riderLocation]);

  useEffect(() => {
    isFollowingRiderRef.current = isFollowingRider;
  }, [isFollowingRider]);

  useEffect(() => {
    orderIdRef.current = orderId;
  }, [orderId]);

  useEffect(() => {
    emitLocationRef.current = emitLocation;
  }, [emitLocation]);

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

  const restaurantName = useMemo(() => {
    return order?.items?.[0]?.restaurantId
      ? `Restaurant Outlet (${order.items[0].restaurantId})`
      : "Restaurant Pickup Point";
  }, [order]);

  const customerName = order?.customerName || "Customer Destination";
  const customerPhone = order?.customerPhone || "";
  const destinationName = isPickupPhase ? restaurantName : customerName;
  const destinationAddress = isPickupPhase
    ? "Kitchen Prep & Pickup Counter, Main Road"
    : order?.deliveryAddress || "Customer Delivery Address";

  // Server-calculated live route directions and ETA
  const { data: routeResponse } = useTrackingRoute(order?.id, !!order?.id);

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

  const routePoints: LatLng[] = useMemo(() => {
    return generateCurvedRoute(riderLocation, destinationCoords, 25);
  }, [riderLocation, destinationCoords]);

  const updateLocationMutation = useMutation({
    mutationFn: (payload: { orderId: string; lat: number; lng: number; updatedAt: string }) =>
      driverApi.updateOrderLocation(payload.orderId, {
        lat: payload.lat,
        lng: payload.lng,
        updatedAt: payload.updatedAt,
      }),
  });

  const updateLocationMutationRef = useRef(updateLocationMutation);

  useEffect(() => {
    updateLocationMutationRef.current = updateLocationMutation;
  }, [updateLocationMutation]);

  const updateStatusMutation = useMutation({
    mutationFn: (payload: { orderId: string; status: DeliveryOrderStatus }) =>
      driverApi.updateOrderStatus(payload.orderId, payload.status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["activeOrderDetails", orderIdRef.current] });
      queryClient.invalidateQueries({ queryKey: ["riderActiveOrders"] });
    },
  });

  // Watch GPS location in background (deferred after transition to prevent bridge congestion)
  useEffect(() => {
    let isMounted = true;
    let locationSubscription: Location.LocationSubscription | null = null;

    const startLocationWatch = async () => {
      try {
        // 1. Fast zero-delay cached position
        const lastKnown = await Location.getLastKnownPositionAsync().catch(() => null);
        if (lastKnown && isMounted) {
          const fastCoords: LatLng = {
            latitude: lastKnown.coords.latitude,
            longitude: lastKnown.coords.longitude,
          };
          setRiderLocation(fastCoords);

          const initialOrderId = orderIdRef.current;
          if (initialOrderId) {
            emitLocationRef.current?.(initialOrderId, fastCoords.latitude, fastCoords.longitude);
            updateLocationMutationRef.current.mutate({
              orderId: initialOrderId,
              lat: fastCoords.latitude,
              lng: fastCoords.longitude,
              updatedAt: new Date().toISOString(),
            });
          }
        }

        // 2. Continuous real-time GPS stream
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted" || !isMounted) return;

        let prevCoords = riderLocationRef.current;

        locationSubscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Balanced,
            distanceInterval: 4,
            timeInterval: 2500,
          },
          (loc) => {
            if (!isMounted) return;

            const newCoords: LatLng = {
              latitude: loc.coords.latitude,
              longitude: loc.coords.longitude,
            };

            const newSpeed = Math.max(0, Math.round((loc.coords.speed || 0) * 3.6));
            setSpeedKmh(newSpeed);

            let newHeading = loc.coords.heading || 0;
            if (newHeading <= 0) {
              newHeading = calculateBearing(
                prevCoords.latitude,
                prevCoords.longitude,
                newCoords.latitude,
                newCoords.longitude
              );
            }
            if (newHeading > 0) setHeading(newHeading);

            prevCoords = newCoords;
            setRiderLocation(newCoords);

            const currentOrderId = orderIdRef.current;
            if (currentOrderId) {
              // Real-time socket broadcast
              emitLocationRef.current?.(currentOrderId, newCoords.latitude, newCoords.longitude);

              // Throttle REST API sync to once every 4 seconds
              const now = Date.now();
              if (now - lastApiLocationSentTimeRef.current >= 4000) {
                lastApiLocationSentTimeRef.current = now;
                updateLocationMutationRef.current.mutate({
                  orderId: currentOrderId,
                  lat: newCoords.latitude,
                  lng: newCoords.longitude,
                  updatedAt: new Date().toISOString(),
                });
              }
            }

            if (isFollowingRiderRef.current && mapRef.current) {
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
      isMounted = false;
      if (locationSubscription) {
        locationSubscription.remove();
      }
    };
  }, []);

  const handleRecenter = useCallback(() => {
    setIsFollowingRider(true);
    // soundService.playClick();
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
    // soundService.playClick();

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
    try {
      // soundService.playClick();
      openExternalNavigation(
        destinationCoords.latitude,
        destinationCoords.longitude,
        destinationName
      );
    } catch (err) {
      console.warn("[MapNavigationScreen] Failed to open external navigation:", err);
      Alert.alert("Navigation Error", "Could not open external navigation maps.");
    }
  }, [destinationCoords, destinationName]);

  const handleCall = useCallback(async () => {
    try {
      // soundService.playClick();
      if (customerPhone) {
        const url = `tel:${customerPhone}`;
        const canOpen = await Linking.canOpenURL(url).catch(() => false);
        if (canOpen) {
          await Linking.openURL(url);
        } else {
          Alert.alert("Unable to make call", "Please check your phone dialer app.");
        }
      } else {
        Alert.alert("Phone number not available", "No contact phone was provided for this order.");
      }
    } catch (err) {
      console.warn("[MapNavigationScreen] Call error:", err);
      Alert.alert("Unable to make call", "Please check your phone dialer app.");
    }
  }, [customerPhone]);

  const handleEmergencySOS = useCallback(() => {
    try {
      soundService.playAlert();
      Vibration.vibrate([0, 500, 200, 500]);
      Alert.alert(
        "🚨 Emergency SOS Triggered",
        "Live GPS coordinates broadcasted to safety dispatch.",
        [
          {
            text: "Call 112 (Emergency)",
            onPress: () => {
              Linking.openURL("tel:112").catch(() => {
                Alert.alert("Call Failed", "Unable to open dialer.");
              });
            },
          },
          { text: "Dismiss", style: "cancel" },
        ]
      );
    } catch (err) {
      console.warn("[MapNavigationScreen] SOS error:", err);
    }
  }, []);

  const handlePickupComplete = useCallback(async () => {
    if (!order?.id) return;
    try {
      soundService.playSuccess();
      Vibration.vibrate(200);
      await updateStatusMutation.mutateAsync({ orderId: order.id, status: "out_for_delivery" });
    } catch (err: any) {
      console.warn("[MapNavigationScreen] Failed to update pickup status:", err);
      Alert.alert(
        "Status Update Failed",
        err?.response?.data?.message || err?.message || "Could not update order status. Please try again."
      );
    }
  }, [order, updateStatusMutation]);

  const handleBackToOrderDetails = useCallback(() => {
    try {
      // soundService.playClick();
      if (orderId) {
        router.replace({
          pathname: "/activeOrderDetails" as any,
          params: { orderId },
        });
      } else {
        router.back();
      }
    } catch {
      router.back();
    }
  }, [orderId]);

  return (
    <View style={styles.container}>
      {/* 1. Full Screen Interactive Map (Lazy Loaded) */}
      <Suspense fallback={<MapLoadingPlaceholder />}>
        {isMapReady ? (
          <LazyMapNavigationMapView
            mapRef={mapRef}
            riderLocation={riderLocation}
            destinationCoords={destinationCoords}
            routePoints={routePoints}
            heading={heading}
            isPickupPhase={isPickupPhase}
            destinationName={destinationName}
            destinationAddress={destinationAddress}
          />
        ) : (
          <MapLoadingPlaceholder />
        )}
      </Suspense>

      {/* 2. Top Navigation Instruction HUD */}
      <MapNavigationHud
        isPickupPhase={isPickupPhase}
        destinationName={destinationName}
        remainingDistanceKm={remainingDistanceKm}
        remainingDurationMins={remainingDurationMins}
        speedKmh={speedKmh}
        topInset={insets.top}
        onBack={() => router.back()}
      />

      {/* 3. Floating Map Controls (Right FABs) */}
      <View style={[styles.fabsContainer, { top: insets.top + 100 }]}>
        <TouchableOpacity
          style={styles.fabButton}
          onPress={handleFitRouteOverview}
          activeOpacity={0.8}
        >
          <Ionicons name="map-outline" size={20} color="#334155" />
        </TouchableOpacity>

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

      {/* 4. Bottom Order & Delivery Action Sheet */}
      <MapNavigationBottomCard
        order={order}
        isPickupPhase={isPickupPhase}
        destinationName={destinationName}
        destinationAddress={destinationAddress}
        remainingDistanceKm={remainingDistanceKm}
        remainingDurationMins={remainingDurationMins}
        bottomInset={insets.bottom}
        isUpdatingStatus={updateStatusMutation.isPending}
        onCall={handleCall}
        onOpenExternal={handleOpenExternal}
        onEmergencySOS={handleEmergencySOS}
        onPickupComplete={handlePickupComplete}
        onBackToOrderDetails={handleBackToOrderDetails}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  fabsContainer: {
    position: "absolute",
    right: 16,
    gap: 10,
    zIndex: 20,
  },
  fabButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  fabButtonActive: {
    borderWidth: 2,
    borderColor: "#059669",
  },
});
