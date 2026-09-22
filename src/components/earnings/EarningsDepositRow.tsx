import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { CashDepositItem } from "@/api/rider-api.type";
import { formatDate } from "./earnings.utils";

interface EarningsDepositRowProps {
  deposit: CashDepositItem;
  isFirst: boolean;
  isLast: boolean;
}

function EarningsDepositRow({ deposit, isFirst, isLast }: EarningsDepositRowProps) {
  const isApproved =
    deposit.status === "approved" || deposit.status === "verified";

  const methodLabel =
    deposit.paymentMethod === "upi"
      ? "UPI Deposit"
      : deposit.paymentMethod === "bank_transfer"
      ? "Bank Transfer"
      : "Hub Cash Drop";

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
          <Ionicons name="arrow-down-circle" size={16} color="#059669" />
        </View>
        <View style={styles.tripInfoCol}>
          <Text style={styles.orderIdText}>{methodLabel}</Text>
          <Text style={styles.payoutSubText}>
            Ref: {deposit.transactionReference || "N/A"} • {formatDate(deposit.createdAt)}
          </Text>
        </View>
      </View>
      <View style={{ alignItems: "flex-end", gap: 2 }}>
        <Text style={styles.depositAmountText}>₹{deposit.amount}</Text>
        <View
          style={[
            styles.statusBadge,
            isApproved ? styles.statusSettled : styles.statusPending,
          ]}
        >
          <Text
            style={[
              styles.statusBadgeText,
              isApproved ? styles.statusSettledText : styles.statusPendingText,
            ]}
          >
            {(deposit.status || "pending").toUpperCase()}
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
  depositAmountText: {
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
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

export default React.memo(EarningsDepositRow);
