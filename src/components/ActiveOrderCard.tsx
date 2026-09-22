import React, { memo } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { DeliveredOrder } from "../api/rider-api.type";

interface ActiveOrderCardProps {
  order: DeliveredOrder;
  onPress: (order: DeliveredOrder) => void;
}

const formatOrderId = (id: string) => {
  if (!id) return "";
  const parts = id.split("-");
  if (parts.length > 1) {
    return `#${parts[parts.length - 1].toUpperCase()}`;
  }
  return `#${id.slice(-6).toUpperCase()}`;
};

export default memo(function ActiveOrderCard({ order, onPress }: ActiveOrderCardProps) {
  const isCOD = String(order.paymentMethod || "").toLowerCase() === "cod";
  const riderEarning = order.riderFee ?? order.deliveryCharge ?? 0;
  const items = Array.isArray(order.items) ? order.items : [];
  const firstItem = items[0] || {};
  const itemImage = firstItem.image || "";
  const restaurantName =
    (order as any).restaurantName ||
    (firstItem.restaurantId ? `Restaurant (${firstItem.restaurantId})` : "Restaurant");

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

      {/* Middle Item & Route Overview */}
      <View style={styles.middleRow}>
        {itemImage ? (
          <Image source={{ uri: itemImage }} style={styles.itemThumbnail} />
        ) : (
          <View style={styles.itemIconBox}>
            <Ionicons name="fast-food-outline" size={24} color="#059669" />
          </View>
        )}

        <View style={styles.addressSection}>
          {/* Pickup Restaurant */}
          <View style={styles.locationRow}>
            <View style={[styles.locationIconCircle, { backgroundColor: "#ECFDF5" }]}>
              <Ionicons name="storefront-outline" size={12} color="#059669" />
            </View>
            <View style={styles.locationInfo}>
              <Text style={styles.locationTitle} numberOfLines={1}>
                {restaurantName}
              </Text>
            </View>
          </View>

          {/* Route Line Indicator */}
          <View style={styles.routeLine} />

          {/* Drop Customer */}
          <View style={styles.locationRow}>
            <View style={[styles.locationIconCircle, { backgroundColor: "#EFF6FF" }]}>
              <Ionicons name="location-sharp" size={12} color="#2563EB" />
            </View>
            <View style={styles.locationInfo}>
              <Text style={styles.locationTitle} numberOfLines={1}>
                {order.customerName ? `${order.customerName} · ` : ""}
                {order.deliveryAddress || "Customer Location"}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Footer Details */}
      <View style={styles.footerRow}>
        <View style={styles.earningContainer}>
          <Text style={styles.earningLabel}>Earning:</Text>
          <Text style={styles.earningValue}>₹{riderEarning}</Text>
        </View>

        <View style={styles.rightActions}>
          <View style={[styles.paymentBadge, isCOD ? styles.codBadge : styles.onlineBadge]}>
            <Ionicons
              name={isCOD ? "cash-outline" : "checkmark-circle"}
              size={12}
              color={isCOD ? "#D97706" : "#059669"}
            />
            <Text style={[styles.paymentBadgeText, isCOD ? styles.codText : styles.onlineText]}>
              {isCOD ? "Cash on Delivery" : "Online Paid"}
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
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    ...theme.shadow.sm,
    gap: 12,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
    paddingBottom: 8,
  },
  orderLabel: {
    fontSize: 9,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.tertiary,
    letterSpacing: 0.5,
  },
  orderIdText: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
    marginTop: 1,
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
  middleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  itemThumbnail: {
    width: 54,
    height: 54,
    borderRadius: 10,
    backgroundColor: "#E2E8F0",
  },
  itemIconBox: {
    width: 54,
    height: 54,
    borderRadius: 10,
    backgroundColor: "#ECFDF5",
    justifyContent: "center",
    alignItems: "center",
  },
  addressSection: {
    flex: 1,
    gap: 2,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  locationIconCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: "center",
    alignItems: "center",
  },
  locationInfo: {
    flex: 1,
  },
  locationTitle: {
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  routeLine: {
    width: 2,
    height: 8,
    backgroundColor: "#E5E7EB",
    marginLeft: 10,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
  },
  earningContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  earningLabel: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
  },
  earningValue: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: "#059669",
  },
  rightActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  paymentBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  codBadge: {
    backgroundColor: "#FEF3C7",
  },
  onlineBadge: {
    backgroundColor: "#ECFDF5",
  },
  paymentBadgeText: {
    fontSize: 10,
    fontFamily: theme.typography.family.bold,
  },
  codText: {
    color: "#D97706",
  },
  onlineText: {
    color: "#059669",
  },
  viewDetailsBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  viewDetailsText: {
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.primary[500],
  },
});
