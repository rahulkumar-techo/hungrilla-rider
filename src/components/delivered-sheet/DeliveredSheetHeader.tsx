import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { formatDate, formatTime } from "@/rider.utils";

interface DeliveredSheetHeaderProps {
  orderId: string;
  createdAt?: string | null;
  onDismiss: () => void;
}

export default function DeliveredSheetHeader({
  orderId,
  createdAt,
  onDismiss,
}: DeliveredSheetHeaderProps) {
  return (
    <View style={styles.headerRow}>
      <View style={styles.headerLeft}>
        <Text style={styles.orderIdTitle}>Order #{orderId.slice(-8).toUpperCase()}</Text>
        <Text style={styles.orderDateSubtitle}>
          {formatDate(createdAt)} • {formatTime(createdAt)}
        </Text>
      </View>

      <TouchableOpacity style={styles.closeButton} onPress={onDismiss} activeOpacity={0.7}>
        <Ionicons name="close" size={20} color={theme.colors.text.secondary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  headerLeft: {
    flex: 1,
  },
  orderIdTitle: {
    fontSize: 18,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  orderDateSubtitle: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#E5E7EB",
    justifyContent: "center",
    alignItems: "center",
  },
});
