import React, { useState, useCallback } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";

export interface RiderDepositCardProps {
  codBalance?: number | string;
  isLoadingBalance?: boolean;
  onDeposit?: (amount: number) => void;
}

/**
 * RiderDepositCard
 *
 * Self-contained Cash Deposit card. Isolates the TextInput state (`depositAmount`)
 * locally so keystrokes stay localized without re-rendering parent screen components.
 * Deconstructed primitive props enable optimal React.memo memoization.
 */
function RiderDepositCardComponent({
  codBalance = 0,
  isLoadingBalance = false,
  onDeposit,
}: RiderDepositCardProps) {
  // Localized input state
  const [depositAmount, setDepositAmount] = useState("");

  const handleDepositPress = useCallback(() => {
    const num = parseFloat(depositAmount);
    if (!isNaN(num) && num > 0) {
      onDeposit?.(num);
      setDepositAmount("");
    }
  }, [depositAmount, onDeposit]);

  const maxPlaceholder = typeof codBalance === "number" || (typeof codBalance === "string" && !isNaN(Number(codBalance)))
    ? `Max ₹${codBalance}`
    : "Enter amount";

  return (
    <View style={styles.depositCard}>
      <View style={styles.depositHeaderRow}>
        <View>
          <Text style={styles.depositCardLabel}>CASH TO DEPOSIT</Text>
          <Text style={styles.depositAmount}>
            {isLoadingBalance ? (
              <ActivityIndicator size="small" color="#D97706" />
            ) : (
              `₹${codBalance}`
            )}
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
        Customer COD cash in your bag — not your salary.
      </Text>

      <View style={styles.depositActionRow}>
        <View style={styles.inputContainer}>
          <TextInput
            placeholder={maxPlaceholder}
            placeholderTextColor="#9CA3AF"
            value={depositAmount}
            onChangeText={setDepositAmount}
            keyboardType="numeric"
            style={styles.depositInput}
          />
        </View>
        <TouchableOpacity
          style={styles.depositButton}
          activeOpacity={0.85}
          onPress={handleDepositPress}
        >
          <Text style={styles.depositButtonText}>Deposit</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export const RiderDepositCard = React.memo(RiderDepositCardComponent);
export default RiderDepositCard;

const styles = StyleSheet.create({
  depositCard: {
    backgroundColor: "#FFFBEB",
    borderRadius: 20,
    padding: 18,
    borderWidth: 1.5,
    borderColor: "#FDE68A",
  },
  depositHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  depositCardLabel: {
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
    color: "#92400E",
    letterSpacing: 0.6,
  },
  depositAmount: {
    fontSize: 32,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
    marginTop: 2,
  },
  walletIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#FEF3C7",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  coinBadge: {
    position: "absolute",
    bottom: 2,
    right: 2,
    backgroundColor: "#FFF",
    borderRadius: 10,
    padding: 2,
  },
  depositDescription: {
    fontSize: 13,
    fontFamily: theme.typography.family.regular,
    color: "#78350F",
    marginTop: 6,
    marginBottom: 14,
  },
  depositActionRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  inputContainer: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 46,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#FCD34D",
  },
  depositInput: {
    fontSize: 14,
    fontFamily: theme.typography.family.medium,
    color: "#111827",
  },
  depositButton: {
    backgroundColor: "#F97316",
    paddingHorizontal: 22,
    height: 46,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  depositButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
  },
});
