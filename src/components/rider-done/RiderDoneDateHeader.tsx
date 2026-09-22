import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";

interface RiderDoneDateHeaderProps {
  title: string;
  count: number;
  totalEarnings: number;
}

function RiderDoneDateHeader({
  title,
  count,
  totalEarnings,
}: RiderDoneDateHeaderProps) {
  const isToday = title === "Today";

  return (
    <View style={styles.dateDividerRow}>
      <View style={styles.dateBadge}>
        <Ionicons
          name={
            isToday
              ? "today-outline"
              : title === "Yesterday"
              ? "time-outline"
              : "calendar-outline"
          }
          size={14}
          color={
            isToday
              ? theme.colors.primary[600]
              : theme.colors.text.secondary
          }
        />
        <Text
          style={[
            styles.dateBadgeText,
            isToday && styles.dateBadgeTextToday,
          ]}
        >
          {title}
        </Text>
      </View>
      <Text style={styles.groupSummaryText}>
        {count} {count === 1 ? "trip" : "trips"} • +₹{totalEarnings}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  dateDividerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 4,
    marginTop: 12,
    marginBottom: 8,
  },
  dateBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  dateBadgeText: {
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.secondary,
  },
  dateBadgeTextToday: {
    color: theme.colors.primary[600],
  },
  groupSummaryText: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.tertiary,
  },
});

export default React.memo(RiderDoneDateHeader);
