import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { DeliveredOrder } from "../../api/rider-api.type";
import { formatDate, formatOrderId, formatTime } from "../../rider.utils";

interface RiderDoneOrderRowProps {
  order: DeliveredOrder;
  onPress: (order: DeliveredOrder) => void;
  isLast?: boolean;
}

function RiderDoneOrderRow({
  order,
  onPress,
  isLast = false,
}: RiderDoneOrderRowProps) {
  const isCOD = order.paymentMethod?.toLowerCase() === "cod";
  const itemsDescription =
    order.items && order.items.length > 0
      ? order.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")
      : `Order ${formatOrderId(order.id)}`;

  const riderEarning = order.riderFee ?? order.deliveryCharge ?? 0;
  const deliveryTime = formatTime(
    order.deliveryVerificationVerifiedAt || order.updatedAt || order.createdAt
  );
  const deliveryDate = formatDate(
    order.deliveryVerificationVerifiedAt || order.updatedAt || order.createdAt
  );

  return (
    <View>
      <TouchableOpacity
        style={styles.deliveryRow}
        onPress={() => onPress(order)}
        activeOpacity={0.7}
      >
        <View style={styles.deliveryLeft}>
          {/* Items Summary & Customer */}
          <Text style={styles.deliveryTitle} numberOfLines={1}>
            {itemsDescription}
          </Text>

          <Text style={styles.customerSub} numberOfLines={1}>
            {formatOrderId(order.id)}{" "}
            {order.customerName ? `• ${order.customerName}` : ""}
          </Text>

          {order.deliveryAddress ? (
            <Text style={styles.addressText} numberOfLines={1}>
              <Ionicons
                name="location-outline"
                size={11}
                color={theme.colors.text.tertiary}
              />{" "}
              {order.deliveryAddress}
            </Text>
          ) : null}

          {/* Time and Payment Badges */}
          <View style={styles.timeTagRow}>
            <Text style={styles.deliveryTime}>
              {deliveryTime}
              {deliveryDate ? ` (${deliveryDate})` : ""}
            </Text>
            <View
              style={[
                styles.paymentBadge,
                isCOD ? styles.codBadge : styles.onlineBadge,
              ]}
            >
              <Text
                style={[
                  styles.paymentText,
                  isCOD ? styles.codText : styles.onlineText,
                ]}
              >
                {isCOD ? "COD" : "ONLINE"}
              </Text>
            </View>
            {order.paymentStatus ? (
              <View
                style={[
                  styles.paymentBadge,
                  order.paymentStatus === "paid"
                    ? styles.paidBadge
                    : styles.pendingBadge,
                ]}
              >
                <Text
                  style={[
                    styles.paymentText,
                    order.paymentStatus === "paid"
                      ? styles.paidText
                      : styles.pendingText,
                  ]}
                >
                  {order.paymentStatus.toUpperCase()}
                </Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* Earnings & Bill with chevron indicator */}
        <View style={styles.deliveryRight}>
          <View style={styles.earningChevronRow}>
            <Text style={styles.earningGreenText}>+₹{riderEarning}</Text>
            <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
          </View>
          <Text style={styles.billText}>Bill: ₹{order.totalAmount}</Text>
        </View>
      </TouchableOpacity>

      {!isLast && <View style={styles.divider} />}
    </View>
  );
}

const styles = StyleSheet.create({
  deliveryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingVertical: 12,
    gap: 12,
  },
  deliveryLeft: {
    flex: 1,
    gap: 3,
  },
  deliveryTitle: {
    fontSize: 14,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.primary,
  },
  customerSub: {
    fontSize: 12,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.secondary,
  },
  addressText: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.tertiary,
    marginTop: 1,
  },
  timeTagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
    flexWrap: "wrap",
  },
  deliveryTime: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.tertiary,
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
  paidBadge: {
    backgroundColor: theme.colors.success[50],
  },
  pendingBadge: {
    backgroundColor: theme.colors.warning[50],
  },
  paymentText: {
    fontSize: 9,
    fontFamily: theme.typography.family.bold,
  },
  codText: {
    color: "#D97706",
  },
  onlineText: {
    color: "#0284C7",
  },
  paidText: {
    color: theme.colors.success[600],
  },
  pendingText: {
    color: theme.colors.warning[500],
  },
  deliveryRight: {
    alignItems: "flex-end",
    gap: 2,
  },
  earningChevronRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  earningGreenText: {
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.success[600],
  },
  billText: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.tertiary,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border.light,
  },
});

export default React.memo(RiderDoneOrderRow);
