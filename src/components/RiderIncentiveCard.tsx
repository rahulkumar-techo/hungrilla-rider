import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";

export interface RiderIncentiveCardProps {
  title?: string;
  subtitle?: string;
  onPress?: () => void;
}

/**
 * RiderIncentiveCard
 *
 * Incentive promotional card.
 */
function RiderIncentiveCardComponent({
  title = "Complete more deliveries",
  subtitle = "Earn more incentives",
  onPress,
}: RiderIncentiveCardProps) {
  return (
    <View style={styles.incentiveCard}>
      <View style={styles.incentiveContent}>
        <Text style={styles.incentiveTitle}>{title}</Text>
        <Text style={styles.incentiveSubtitle}>{subtitle}</Text>

        <TouchableOpacity
          style={styles.incentiveButton}
          activeOpacity={0.85}
          onPress={onPress}
        >
          <Text style={styles.incentiveButtonText}>View Incentives</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.giftIconBox}>
        <Ionicons name="gift" size={54} color="#8B5CF6" />
      </View>
    </View>
  );
}

export const RiderIncentiveCard = React.memo(RiderIncentiveCardComponent);
export default RiderIncentiveCard;

const styles = StyleSheet.create({
  incentiveCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F3E8FF",
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: "#E9D5FF",
  },
  incentiveContent: {
    flex: 1,
  },
  incentiveTitle: {
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
    color: "#4C1D95",
  },
  incentiveSubtitle: {
    fontSize: 13,
    fontFamily: theme.typography.family.medium,
    color: "#6D28D9",
    marginTop: 2,
    marginBottom: 14,
  },
  incentiveButton: {
    backgroundColor: "#6D28D9",
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  incentiveButtonText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
  },
  giftIconBox: {
    width: 70,
    height: 70,
    justifyContent: "center",
    alignItems: "center",
  },
});
