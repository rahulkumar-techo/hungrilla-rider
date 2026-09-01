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
import DeliveryOtpVerification from "../DeliveryOtpVerification";

interface ActiveOrderDeliveryActionProps {
  order: DeliveredOrder;
  currentStepIndex: number;
  isUpdatingStatus: boolean;
  onMarkOutForDelivery: () => void;
  onDeliverySuccess: () => void;
  onShowToast?: (message: string, type?: "notification" | "success" | "error") => void;
}

export default function ActiveOrderDeliveryAction({
  order,
  currentStepIndex,
  isUpdatingStatus,
  onMarkOutForDelivery,
  onDeliverySuccess,
  onShowToast,
}: ActiveOrderDeliveryActionProps) {
  return (
    <View style={styles.actionContainer}>
      {currentStepIndex >= 1 ? (
        <DeliveryOtpVerification
          order={order}
          onDeliverySuccess={onDeliverySuccess}
          onShowToast={onShowToast}
        />
      ) : (
        <TouchableOpacity
          style={[
            styles.markOutForDeliveryBtn,
            isUpdatingStatus && styles.btnDisabled,
          ]}
          onPress={onMarkOutForDelivery}
          disabled={isUpdatingStatus}
          activeOpacity={0.85}
        >
          {isUpdatingStatus ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="bicycle" size={20} color="#FFFFFF" />
              <Text style={styles.markOutForDeliveryBtnText}>
                Mark as Out for Delivery
              </Text>
            </>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  actionContainer: {
    marginTop: 8,
  },
  markOutForDeliveryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#10B981",
    height: 52,
    borderRadius: 14,
    gap: 10,
    ...theme.shadow.sm,
  },
  markOutForDeliveryBtnText: {
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
  btnDisabled: {
    opacity: 0.6,
  },
});
