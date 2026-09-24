import React from "react";
import { StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";

export interface OrderSafetyQuickBarProps {
  orderStatus?: string;
  isGeofencePending?: boolean;
  onArrived: () => void;
  onShareLocation: () => void;
  onReportIssue: () => void;
  onEmergencySOS: () => void;
}

export default function OrderSafetyQuickBar({
  orderStatus,
  isGeofencePending = false,
  onArrived,
  onShareLocation,
  onReportIssue,
  onEmergencySOS,
}: OrderSafetyQuickBarProps) {
  const { width } = useWindowDimensions();
  const isSmall = width < 380;
  const isTiny = width < 340;
  const isOutForDelivery = orderStatus === "out_for_delivery";

  return (
    <View style={styles.quickSafetyCard}>
      <TouchableOpacity
        style={styles.arrivedBtn}
        onPress={onArrived}
        disabled={isGeofencePending}
        activeOpacity={0.8}
      >
        <Ionicons name="navigate-circle" size={18} color="#059669" />
        <Text style={styles.arrivedBtnText} numberOfLines={1}>
          {isOutForDelivery
            ? isSmall
              ? "Arrived at Doorstep"
              : "I Have Arrived at Doorstep"
            : isSmall
              ? "Arrived at Restaurant"
              : "I Have Arrived at Restaurant"}
        </Text>
      </TouchableOpacity>

      <View style={styles.safetyActionRow}>
        <TouchableOpacity
          style={styles.safetyActionBtn}
          onPress={onShareLocation}
          activeOpacity={0.8}
        >
          <Ionicons name="share-social-outline" size={15} color="#2563EB" />
          <Text style={styles.safetyActionText} numberOfLines={1} ellipsizeMode="tail">
            {isTiny ? "Share" : isSmall ? "Live Link" : "Share Live Link"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.safetyActionBtn}
          onPress={onReportIssue}
          activeOpacity={0.8}
        >
          <Ionicons name="construct-outline" size={15} color="#D97706" />
          <Text style={styles.safetyActionText} numberOfLines={1} ellipsizeMode="tail">
            {isTiny ? "Issue" : isSmall ? "Report" : "Report Issue"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.safetyActionBtn, styles.sosBtn]}
          onPress={onEmergencySOS}
          activeOpacity={0.8}
        >
          <Ionicons name="warning-outline" size={15} color="#DC2626" />
          <Text style={[styles.safetyActionText, styles.sosText]} numberOfLines={1} ellipsizeMode="tail">
            SOS
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  quickSafetyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    gap: 8,
    ...theme.shadow.sm,
  },
  arrivedBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#ECFDF5",
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  arrivedBtnText: {
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
    color: "#059669",
    flexShrink: 1,
  },
  safetyActionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    width: "100%",
  },
  safetyActionBtn: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 9,
    paddingHorizontal: 4,
    backgroundColor: "#F9FAFB",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  safetyActionText: {
    fontSize: 11,
    fontFamily: theme.typography.family.semiBold,
    color: "#374151",
    flexShrink: 1,
  },
  sosBtn: {
    borderColor: "#FCA5A5",
    backgroundColor: "#FEF2F2",
  },
  sosText: {
    color: "#DC2626",
    fontFamily: theme.typography.family.bold,
  },
});
