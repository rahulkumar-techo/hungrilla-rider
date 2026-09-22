import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { theme } from "@/themes";

interface EarningsCodCardProps {
  cashInHand: number;
  maxCodLimit: number;
}

function EarningsCodCard({ cashInHand, maxCodLimit }: EarningsCodCardProps) {
  const ratio = Math.min(1, cashInHand / (maxCodLimit || 1));
  const isExceeded = cashInHand > maxCodLimit;

  return (
    <View style={styles.codSummaryCard}>
      <View style={styles.codTopRow}>
        <View>
          <Text style={styles.codTitle}>Cash in Hand</Text>
          <Text style={styles.codAmount}>₹{cashInHand}</Text>
        </View>
        <View style={styles.codLimitBadge}>
          <Text style={styles.codLimitText}>Cap: ₹{maxCodLimit}</Text>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBarBg}>
        <View
          style={[
            styles.progressBarFill,
            { width: `${ratio * 100}%` },
            ratio > 0.8 && { backgroundColor: "#EF4444" },
          ]}
        />
      </View>

      <Text style={styles.codHintText}>
        {isExceeded
          ? "⚠️ COD Limit exceeded. Handover cash to continue receiving orders."
          : `₹${Math.max(0, maxCodLimit - cashInHand)} remaining before deposit is required.`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  codSummaryCard: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    padding: 16,
    marginBottom: 12,
    ...theme.shadow.sm,
  },
  codTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  codTitle: {
    fontSize: 12,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.secondary,
  },
  codAmount: {
    fontSize: 24,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
    marginTop: 2,
  },
  codLimitBadge: {
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  codLimitText: {
    fontSize: 11,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.secondary,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: "#E5E7EB",
    borderRadius: 4,
    overflow: "hidden",
    marginVertical: 12,
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: theme.colors.primary[500],
    borderRadius: 4,
  },
  codHintText: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
  },
});

export default React.memo(EarningsCodCard);
