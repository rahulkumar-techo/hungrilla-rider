import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";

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
  const isOutForDelivery = orderStatus === "out_for_delivery";

  return (
    <View style={styles.quickSafetyCard}>
      <TouchableOpacity
        style={styles.arrivedBtn}
        onPress={onArrived}
        disabled={isGeofencePending}
        activeOpacity={0.8}
      >
        <Ionicons name="navigate-circle" size={20} color="#059669" />
        <Text style={styles.arrivedBtnText}>
          {isOutForDelivery
            ? "I Have Arrived at Doorstep"
            : "I Have Arrived at Restaurant"}
        </Text>
      </TouchableOpacity>

      <View style={styles.safetyActionRow}>
        <TouchableOpacity
          style={styles.safetyActionBtn}
          onPress={onShareLocation}
          activeOpacity={0.8}
        >
          <Ionicons name="share-social-outline" size={16} color="#2563EB" />
          <Text style={styles.safetyActionText}>Share Live Link</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.safetyActionBtn}
          onPress={onReportIssue}
          activeOpacity={0.8}
        >
          <Ionicons name="construct-outline" size={16} color="#D97706" />
          <Text style={styles.safetyActionText}>Report Issue</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.safetyActionBtn, { borderColor: "#FCA5A5" }]}
          onPress={onEmergencySOS}
          activeOpacity={0.8}
        >
          <Ionicons name="warning-outline" size={16} color="#DC2626" />
          <Text style={[styles.safetyActionText, { color: "#DC2626" }]}>SOS</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  quickSafetyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    gap: 10,
  },
  arrivedBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#ECFDF5",
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  arrivedBtnText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#059669",
  },
  safetyActionRow: {
    flexDirection: "row",
    gap: 8,
  },
  safetyActionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 9,
    backgroundColor: "#F9FAFB",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  safetyActionText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#374151",
  },
});
