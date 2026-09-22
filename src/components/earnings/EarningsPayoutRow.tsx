import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { PayoutItem } from "@/api/rider-api.type";
import { formatDate } from "./earnings.utils";

interface EarningsPayoutRowProps {
  payout: PayoutItem;
  isFirst: boolean;
  isLast: boolean;
}

function EarningsPayoutRow({ payout, isFirst, isLast }: EarningsPayoutRowProps) {
  const isSuccess =
    payout.status === "completed" ||
    payout.status === "success" ||
    payout.status === "processed";

  return (
    <View
      style={[
        styles.itemCardRow,
        isFirst && styles.itemCardTop,
        isLast && styles.itemCardBottom,
        isFirst && isLast && styles.itemCardSingle,
      ]}
    >
      <View style={styles.tripLeft}>
        <View style={[styles.tripIconBox, styles.settledIconBox]}>
          <Ionicons name="wallet-outline" size={16} color={theme.colors.success[600]} />
        </View>
        <View style={styles.tripInfoCol}>
          <Text style={styles.orderIdText}>
            {payout.bankAccount || "Registered Bank Account"}
          </Text>
          <Text style={styles.payoutSubText}>
            UTR: {payout.utr || "Processing"} • {formatDate(payout.payoutDate)}
          </Text>
        </View>
      </View>
      <View style={{ alignItems: "flex-end", gap: 2 }}>
        <Text style={styles.payoutAmountText}>
          ₹{payout.amount}
        </Text>
        <View
          style={[
            styles.statusBadge,
            isSuccess ? styles.statusSettled : styles.statusPending,
          ]}
        >
          <Text
            style={[
              styles.statusBadgeText,
              isSuccess ? styles.statusSettledText : styles.statusPendingText,
            ]}
          >
            {(payout.status || "processing").toUpperCase()}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  itemCardRow: {
    backgroundColor: theme.colors.surface.primary,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: theme.colors.border.light,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  itemCardTop: {
    borderTopLeftRadius: theme.radius.lg,
    borderTopRightRadius: theme.radius.lg,
    borderTopWidth: 1,
  },
  itemCardBottom: {
    borderBottomLeftRadius: theme.radius.lg,
    borderBottomRightRadius: theme.radius.lg,
    borderBottomWidth: 1,
    marginBottom: 6,
    ...theme.shadow.sm,
  },
  itemCardSingle: {
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    marginBottom: 6,
    ...theme.shadow.sm,
  },
  tripLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  tripIconBox: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
  },
  settledIconBox: {
    backgroundColor: "#DCFCE7",
  },
  tripInfoCol: {
    flex: 1,
  },
  orderIdText: {
    fontSize: 13,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.primary,
  },
  payoutSubText: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.tertiary,
    marginTop: 2,
  },
  payoutAmountText: {
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
    color: "#059669",
  },
  statusBadge: {
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: 4,
  },
  statusSettled: {
    backgroundColor: "#DCFCE7",
  },
  statusPending: {
    backgroundColor: "#FEF3C7",
  },
  statusBadgeText: {
    fontSize: 9,
    fontFamily: theme.typography.family.bold,
  },
  statusSettledText: {
    color: "#166534",
  },
  statusPendingText: {
    color: "#B45309",
  },
});

export default React.memo(EarningsPayoutRow);
