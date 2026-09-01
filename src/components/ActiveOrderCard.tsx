import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { DeliveredOrder } from "../api/rider-api.type";

interface ActiveOrderCardProps {
  order: DeliveredOrder;
  onPress: (order: DeliveredOrder) => void;
}

/**
 * Format short order ID
 */
const formatOrderId = (id: string) => {
  if (!id) return "";
  const parts = id.split("-");
  if (parts.length > 1) {
    return `#${parts[parts.length - 1].toUpperCase()}`;
  }
  return `#${id.slice(-6).toUpperCase()}`;
};

/**
 * Reusable Active Order Card for Rider active deliveries list.
 */
export default function ActiveOrderCard({ order, onPress }: ActiveOrderCardProps) {
  const isCOD = order.paymentMethod?.toLowerCase() === "cod";
  const riderEarning = order.riderFee ?? order.deliveryCharge ?? 80;


  const getStatusBadge = () => {
    const status = order.orderStatus
      ? order.orderStatus.trim().toLowerCase().replace(/[\s-]+/g, "_")
      : "";

    if (status === "cancelled" || status === "rejected" || status === "failed") {
      return { label: "CANCELLED", bg: "#FEE2E2", color: "#DC2626" };
    }
    if (status === "delivered" || status === "completed" || status === "done") {
      return { label: "DELIVERED", bg: "#DCFCE7", color: "#16A34A" };
    }
    if (status === "preparing" || status === "ready" || status === "at_restaurant") {
      return { label: "AT RESTAURANT", bg: "#FEF3C7", color: "#D97706" };
    }
    if (status === "accepted" || status === "placed") {
      return { label: "ACCEPTED", bg: "#EFF6FF", color: "#2563EB" };
    }

    return { label: "OUT FOR DELIVERY", bg: "#ECFDF5", color: "#059669" };
  };

  const statusBadge = getStatusBadge();

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.88}
      onPress={() => onPress(order)}
    >
      {/* Top Header Row */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.orderLabel}>ACTIVE DELIVERY</Text>
          <Text style={styles.orderIdText}>{formatOrderId(order.id)}</Text>
        </View>

        <View style={[styles.statusBadge, { backgroundColor: statusBadge.bg }]}>
          <View style={[styles.statusDot, { backgroundColor: statusBadge.color }]} />
          <Text style={[styles.statusBadgeText, { color: statusBadge.color }]}>
            {statusBadge.label}
          </Text>
        </View>
      </View>

      {/* Addresses Section */}
      <View style={styles.addressSection}>
        {/* Pickup Restaurant */}
        <View style={styles.locationRow}>
          <View style={[styles.locationIconCircle, { backgroundColor: "#ECFDF5" }]}>
            <Ionicons name="storefront-outline" size={14} color="#059669" />
          </View>
          <View style={styles.locationInfo}>
            <Text style={styles.locationType}>Pickup</Text>
            <Text style={styles.locationTitle} numberOfLines={1}>
              {order.items?.[0]?.restaurantId ? `Restaurant (${order.items[0].restaurantId})` : "Restaurant"}
            </Text>
          </View>
        </View>

        {/* Route Line Indicator */}
        <View style={styles.routeLine} />

        {/* Drop Customer */}
        <View style={styles.locationRow}>
          <View style={[styles.locationIconCircle, { backgroundColor: "#EFF6FF" }]}>
            <Ionicons name="location-sharp" size={14} color="#2563EB" />
          </View>
          <View style={styles.locationInfo}>
            <Text style={styles.locationType}>Deliver To</Text>
            <Text style={styles.locationTitle} numberOfLines={1}>
              {order.customerName || "Customer"} · {order.deliveryAddress || "Delivery Address"}
            </Text>
          </View>
        </View>
      </View>

      {/* Footer Details */}
      <View style={styles.footerRow}>
        <View style={styles.earningContainer}>
          <Text style={styles.earningLabel}>Trip Earning</Text>
          <Text style={styles.earningValue}>₹{riderEarning}</Text>
        </View>

        <View style={styles.rightActions}>
          <View style={[styles.paymentBadge, isCOD ? styles.codBadge : styles.onlineBadge]}>
            <Text style={[styles.paymentBadgeText, isCOD ? styles.codText : styles.onlineText]}>
              {isCOD ? "COD" : "ONLINE"}
            </Text>
          </View>

          <View style={styles.viewDetailsBtn}>
            <Text style={styles.viewDetailsText}>Details</Text>
            <Ionicons name="chevron-forward" size={14} color={theme.colors.primary[500]} />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    ...theme.shadow.sm,
    gap: 14,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
    paddingBottom: 10,
  },
  orderLabel: {
    fontSize: 10,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.tertiary,
    letterSpacing: 0.5,
  },
  orderIdText: {
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusBadgeText: {
    fontSize: 10,
    fontFamily: theme.typography.family.bold,
    letterSpacing: 0.4,
  },
  addressSection: {
    gap: 4,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  locationIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  locationInfo: {
    flex: 1,
  },
  locationType: {
    fontSize: 10,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.tertiary,
    textTransform: "uppercase",
  },
  locationTitle: {
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
    marginTop: 1,
  },
  routeLine: {
    width: 2,
    height: 12,
    backgroundColor: "#E5E7EB",
    marginLeft: 13,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  earningContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  earningLabel: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
  },
  earningValue: {
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
    color: "#059669",
  },
  rightActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  paymentBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  codBadge: {
    backgroundColor: "#FEF3C7",
  },
  onlineBadge: {
    backgroundColor: "#E0F2FE",
  },
  paymentBadgeText: {
    fontSize: 9,
    fontFamily: theme.typography.family.bold,
  },
  codText: {
    color: "#D97706",
  },
  onlineText: {
    color: "#0284C7",
  },
  viewDetailsBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  viewDetailsText: {
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.primary[500],
  },
});
