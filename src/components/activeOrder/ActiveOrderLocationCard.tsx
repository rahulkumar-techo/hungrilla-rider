import React from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { DeliveredOrder } from "../../api/rider-api.type";

interface ActiveOrderLocationCardProps {
  order: DeliveredOrder;
  isNavigating?: boolean;
  onCallCustomer: (phoneNumber: string) => void;
  onNavigate: () => void;
}

export default function ActiveOrderLocationCard({
  order,
  isNavigating = false,
  onCallCustomer,
  onNavigate,
}: ActiveOrderLocationCardProps) {
  const restaurantName = order.items?.[0]?.restaurantId
    ? `Restaurant (${order.items[0].restaurantId})`
    : "The Restaurant";

  return (
    <View style={styles.contactCard}>
      {/* Pickup Point */}
      <View style={styles.locationItem}>
        <View style={styles.locationLeft}>
          <View
            style={[styles.locationIconBox, { backgroundColor: "#ECFDF5" }]}
          >
            <Ionicons name="storefront-outline" size={18} color="#059669" />
          </View>
          <View style={styles.locationTexts}>
            <Text style={styles.locationSub}>Pickup from Restaurant</Text>
            <Text style={styles.locationTitle}>{restaurantName}</Text>
            <Text style={styles.locationAddress}>Kitchen Ready & Packed</Text>
          </View>
        </View>
      </View>

      <View style={styles.divider} />

      {/* Drop Point: Customer */}
      <View style={styles.locationItem}>
        <View style={styles.locationLeft}>
          <View
            style={[styles.locationIconBox, { backgroundColor: "#EFF6FF" }]}
          >
            <Ionicons name="location-sharp" size={18} color="#2563EB" />
          </View>
          <View style={styles.locationTexts}>
            <Text style={styles.locationSub}>Deliver to Customer</Text>
            <Text style={styles.locationTitle}>{order.customerName}</Text>
            <Text style={styles.locationAddress}>
              {order.deliveryAddress}{" "}
              {order.pinCode ? `• ${order.pinCode}` : ""}
            </Text>
          </View>
        </View>

        {order.customerPhone ? (
          <TouchableOpacity
            style={styles.callButton}
            onPress={() => onCallCustomer(order.customerPhone)}
            activeOpacity={0.7}
          >
            <Ionicons name="call" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Navigation Action Button */}
      <TouchableOpacity
        style={styles.navigateBtn}
        onPress={onNavigate}
        activeOpacity={0.85}
      >
        {isNavigating ? (
          <ActivityIndicator size="small" color="#111827" />
        ) : (
          <>
            <Ionicons name="navigate" size={18} color="#111827" />
            <Text style={styles.navigateText}>Navigate to Customer</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  contactCard: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    ...theme.shadow.sm,
  },
  locationItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  locationLeft: {
    flexDirection: "row",
    gap: 12,
    flex: 1,
  },
  locationIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  locationTexts: {
    flex: 1,
  },
  locationSub: {
    fontSize: 11,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.secondary,
    textTransform: "uppercase",
  },
  locationTitle: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
    marginTop: 1,
  },
  locationAddress: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    marginTop: 2,
    lineHeight: 16,
  },
  callButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primary[500],
    justifyContent: "center",
    alignItems: "center",
    ...theme.shadow.sm,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border.light,
    marginVertical: 12,
  },
  navigateBtn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    height: 46,
    borderRadius: 12,
    marginTop: 14,
  },
  navigateText: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },
});
