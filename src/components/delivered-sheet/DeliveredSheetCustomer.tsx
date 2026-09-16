import React, { useCallback } from "react";
import { Linking, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";

interface DeliveredSheetCustomerProps {
  customerName?: string | null;
  customerPhone?: string | null;
  deliveryAddress?: string | null;
  pinCode?: string | null;
}

export default function DeliveredSheetCustomer({
  customerName,
  customerPhone,
  deliveryAddress,
  pinCode,
}: DeliveredSheetCustomerProps) {
  const handleCallCustomer = useCallback((phone: string) => {
    if (!phone) return;
    Linking.openURL(`tel:${phone}`).catch((err) => {
      console.error("Failed to open phone dialer:", err);
    });
  }, []);

  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeader}>
        <Ionicons name="person-circle-outline" size={20} color={theme.colors.primary[500]} />
        <Text style={styles.sectionHeading}>Customer Details</Text>
      </View>

      <View style={styles.customerRow}>
        <View style={styles.customerInfo}>
          <Text style={styles.customerName}>{customerName || "Customer"}</Text>
          <Text style={styles.customerPhone}>{customerPhone || "No phone provided"}</Text>
        </View>

        {customerPhone ? (
          <TouchableOpacity
            style={styles.callButton}
            onPress={() => handleCallCustomer(customerPhone)}
            activeOpacity={0.8}
          >
            <Ionicons name="call" size={16} color="#FFFFFF" />
            <Text style={styles.callButtonText}>Call</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Delivery Address & Pincode */}
      {deliveryAddress ? (
        <View style={styles.addressBox}>
          <Ionicons name="location-sharp" size={18} color="#EF4444" style={{ marginTop: 2 }} />
          <View style={{ flex: 1 }}>
            <Text style={styles.addressLabel}>Drop-off Address</Text>
            <Text style={styles.addressValue}>{deliveryAddress}</Text>
            {pinCode ? (
              <Text style={styles.pinCodeText}>Pincode: {pinCode}</Text>
            ) : null}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  sectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    ...theme.shadow.sm,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    paddingBottom: 10,
  },
  sectionHeading: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  customerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  customerInfo: {
    flex: 1,
    gap: 2,
  },
  customerName: {
    fontSize: 15,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.primary,
  },
  customerPhone: {
    fontSize: 13,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
  },
  callButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: theme.radius.full,
  },
  callButtonText: {
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
  addressBox: {
    flexDirection: "row",
    gap: 10,
    backgroundColor: "#F9FAFB",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  addressLabel: {
    fontSize: 11,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.secondary,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  addressValue: {
    fontSize: 13,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.primary,
    lineHeight: 18,
  },
  pinCodeText: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
});
