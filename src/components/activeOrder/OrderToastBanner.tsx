import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";

export interface ToastInfo {
  message: string;
  type: "notification" | "success" | "error";
}

export interface OrderToastBannerProps {
  toastInfo: ToastInfo | null;
  safeTop: number;
  onDismiss: () => void;
}

export default function OrderToastBanner({
  toastInfo,
  safeTop,
  onDismiss,
}: OrderToastBannerProps) {
  if (!toastInfo) return null;

  return (
    <View style={[styles.toastWrapper, { top: Math.max(safeTop, 8) + 4 }]}>
      <View
        style={[
          styles.toastCard,
          toastInfo.type === "error" && styles.toastCardError,
          toastInfo.type === "success" && styles.toastCardSuccess,
        ]}
      >
        <View
          style={[
            styles.toastIconBox,
            toastInfo.type === "error" && styles.toastIconBoxError,
            toastInfo.type === "success" && styles.toastIconBoxSuccess,
          ]}
        >
          <Ionicons
            name={
              toastInfo.type === "error"
                ? "alert-circle"
                : toastInfo.type === "success"
                ? "checkmark-circle"
                : "paper-plane"
            }
            size={18}
            color={
              toastInfo.type === "error"
                ? "#EF4444"
                : toastInfo.type === "success"
                ? "#10B981"
                : "#3B82F6"
            }
          />
        </View>
        <View style={styles.toastContent}>
          <Text style={styles.toastTitle}>
            {toastInfo.type === "error"
              ? "Action Failed"
              : toastInfo.type === "success"
              ? "Order Success"
              : "Order Notification"}
          </Text>
          <Text style={styles.toastDesc} numberOfLines={2}>
            {toastInfo.message}
          </Text>
        </View>
        <TouchableOpacity
          onPress={onDismiss}
          style={styles.toastCloseBtn}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name="close" size={16} color="#9CA3AF" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  toastWrapper: {
    position: "absolute",
    left: 16,
    right: 16,
    zIndex: 999,
  },
  toastCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 8,
    gap: 10,
  },
  toastCardError: {
    borderColor: "#FCA5A5",
    backgroundColor: "#FEF2F2",
  },
  toastCardSuccess: {
    borderColor: "#86EFAC",
    backgroundColor: "#F0FDF4",
  },
  toastIconBox: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
  },
  toastIconBoxError: {
    backgroundColor: "#FEE2E2",
  },
  toastIconBoxSuccess: {
    backgroundColor: "#DCFCE7",
  },
  toastContent: {
    flex: 1,
  },
  toastTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#111827",
  },
  toastDesc: {
    fontSize: 12,
    color: "#4B5563",
    marginTop: 1,
  },
  toastCloseBtn: {
    padding: 4,
  },
});
