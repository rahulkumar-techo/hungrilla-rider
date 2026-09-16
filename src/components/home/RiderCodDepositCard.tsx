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

export interface RiderCodDepositCardProps {
  cashInHand: number;
  maxCodLimit: number;
  isLoading?: boolean;
  onPressDeposit: () => void;
}

export default function RiderCodDepositCard({
  cashInHand,
  maxCodLimit,
  isLoading = false,
  onPressDeposit,
}: RiderCodDepositCardProps) {
  const isLimitExceeded = maxCodLimit > 0 && cashInHand > maxCodLimit;

  return (
    <View style={styles.depositCard}>
      <View style={styles.depositHeaderRow}>
        <View>
          <View style={styles.labelRow}>
            <Text style={styles.depositCardLabel}>CASH TO DEPOSIT</Text>
            {isLimitExceeded && (
              <View style={styles.limitExceededBadge}>
                <Text style={styles.limitExceededText}>LIMIT EXCEEDED</Text>
              </View>
            )}
          </View>
          <Text style={styles.depositAmount}>
            {isLoading ? <ActivityIndicator size={24} color="#D97706" /> : `₹${cashInHand}`}
          </Text>
        </View>
        <View style={styles.walletIconContainer}>
          <Ionicons name="wallet" size={36} color="#D97706" />
          <View style={styles.coinBadge}>
            <Ionicons name="cash" size={14} color="#F59E0B" />
          </View>
        </View>
      </View>

      <Text style={styles.depositDescription}>
        Customer COD cash in bag (Limit: ₹{maxCodLimit}). Deposit to reset your limit.
      </Text>

      <View style={styles.depositActionRow}>
        <TouchableOpacity
          style={styles.depositButton}
          activeOpacity={0.85}
          onPress={onPressDeposit}
        >
          <Ionicons name="arrow-up-circle-outline" size={18} color="#FFFFFF" />
          <Text style={styles.depositButtonText}>Deposit COD Cash</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  depositCard: {
    backgroundColor: "#FFFBEB",
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  depositHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  depositCardLabel: {
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
    color: "#B45309",
    letterSpacing: 0.8,
  },
  limitExceededBadge: {
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  limitExceededText: {
    color: "#DC2626",
    fontSize: 9,
    fontFamily: theme.typography.family.bold,
  },
  depositAmount: {
    fontSize: 28,
    fontFamily: theme.typography.family.bold,
    color: "#92400E",
    marginTop: 2,
  },
  walletIconContainer: {
    position: "relative",
  },
  coinBadge: {
    position: "absolute",
    bottom: -2,
    right: -2,
    backgroundColor: "#FEF3C7",
    borderRadius: 10,
    padding: 2,
  },
  depositDescription: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#B45309",
    marginBottom: 14,
    lineHeight: 16,
  },
  depositActionRow: {
    flexDirection: "row",
    gap: 10,
  },
  depositButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#059669",
    paddingVertical: 11,
    borderRadius: 12,
  },
  depositButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
  },
});
