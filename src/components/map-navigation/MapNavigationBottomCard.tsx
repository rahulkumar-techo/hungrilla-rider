import React, { memo } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { formatDistance } from "@/utils/map.utils";
import { MapNavigationBottomCardProps } from "./map-navigation.types";
import { theme } from "@/themes";

export const MapNavigationBottomCard = memo(function MapNavigationBottomCard({
  order,
  isPickupPhase,
  destinationName,
  destinationAddress,
  remainingDistanceKm,
  remainingDurationMins,
  bottomInset,
  isUpdatingStatus,
  onCall,
  onOpenExternal,
  onEmergencySOS,
  onPickupComplete,
  onBackToOrderDetails,
}: MapNavigationBottomCardProps) {
  const { width } = useWindowDimensions();
  const isSmall = width < 380;
  const isTiny = width < 340;

  return (
    <View
      style={[
        styles.container,
        { paddingBottom: Math.max(bottomInset, 16) },
      ]}
    >
      <View style={styles.card}>
        {/* Header Row: Target Info & Calling action */}
        <View style={styles.headerRow}>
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
                <Text style={styles.orderIdText}>
                  #{order.id.slice(-6).toUpperCase()}
                </Text>
              ) : null}
            </View>

            <Text style={styles.destinationName} numberOfLines={1}>
              {destinationName}
            </Text>
            <Text style={styles.destinationAddressText} numberOfLines={2}>
              {destinationAddress}
            </Text>
          </View>

          {/* Call Action Button */}
          <TouchableOpacity
            style={styles.callButton}
            onPress={onCall}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="call" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Quick Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Ionicons name="pin-outline" size={16} color="#64748B" />
            <Text style={styles.statLabel}>Distance:</Text>
            <Text style={styles.statValue}>
              {formatDistance(remainingDistanceKm)}
            </Text>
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
            style={[styles.externalMapsButton, isSmall && { paddingHorizontal: 8 }]}
            onPress={onOpenExternal}
            activeOpacity={0.75}
            hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
          >
            <Ionicons name="navigate-outline" size={16} color="#059669" />
            <Text style={[styles.externalMapsText, isSmall && { fontSize: 11 }]} numberOfLines={1}>
              {isTiny ? "Maps" : isSmall ? "Maps" : "Google Maps"}
            </Text>
          </TouchableOpacity>

          {/* Emergency SOS Button */}
          <TouchableOpacity
            style={[styles.sosButton, isSmall && { paddingHorizontal: 8 }]}
            onPress={onEmergencySOS}
            activeOpacity={0.75}
            hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
          >
            <Ionicons name="alert-circle" size={16} color="#EF4444" />
            <Text style={[styles.sosText, isSmall && { fontSize: 11 }]} numberOfLines={1}>SOS</Text>
          </TouchableOpacity>

          {/* Primary Action Button */}
          {isPickupPhase ? (
            <TouchableOpacity
              style={[
                styles.primaryActionButton,
                isUpdatingStatus && { opacity: 0.7 },
              ]}
              onPress={onPickupComplete}
              disabled={isUpdatingStatus}
              activeOpacity={0.8}
              hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
            >
              {isUpdatingStatus ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <>
                  <Text style={[styles.primaryActionText, isSmall && { fontSize: 12 }]} numberOfLines={1} ellipsizeMode="tail">
                    {isSmall ? "Picked Up" : "Food Picked Up"}
                  </Text>
                  <Ionicons name="chevron-forward" size={15} color="#FFFFFF" />
                </>
              )}
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.primaryActionButton, styles.orderDetailActionBtn]}
              onPress={onBackToOrderDetails}
              activeOpacity={0.8}
              hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
            >
              <Text style={[styles.primaryActionText, isSmall && { fontSize: 12 }]} numberOfLines={1} ellipsizeMode="tail">
                {isSmall ? "Details & OTP" : "Order Details & OTP"}
              </Text>
              <Ionicons name="chevron-forward" size={15} color="#FFFFFF" />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 0,
    left: 16,
    right: 16,
    zIndex: 20,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 16,
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusBadgeText: {
    fontSize: 10,
    fontFamily: theme.typography.family.bold,
    letterSpacing: 0.3,
  },
  orderIdText: {
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
    color: "#64748B",
  },
  destinationName: {
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
    color: "#0F172A",
  },
  destinationAddressText: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#64748B",
    marginTop: 2,
    lineHeight: 16,
  },
  callButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#059669",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 12,
    elevation: 2,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  statItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statDivider: {
    width: 1,
    height: 16,
    backgroundColor: "#E2E8F0",
    marginHorizontal: 8,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#64748B",
  },
  statValue: {
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
    color: "#0F172A",
  },
  actionButtonsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    width: "100%",
  },
  externalMapsButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    paddingHorizontal: 10,
    height: 44,
    borderRadius: 12,
    minWidth: 0,
    flexShrink: 0,
  },
  externalMapsText: {
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
    color: "#059669",
  },
  sosButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    paddingHorizontal: 10,
    height: 44,
    borderRadius: 12,
    minWidth: 0,
    flexShrink: 0,
  },
  sosText: {
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
    color: "#EF4444",
  },
  primaryActionButton: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    backgroundColor: theme.colors.primary[500],
    height: 44,
    borderRadius: 12,
    paddingHorizontal: 8,
  },
  orderDetailActionBtn: {
    backgroundColor: "#2563EB",
  },
  primaryActionText: {
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
    flexShrink: 1,
  },
});
