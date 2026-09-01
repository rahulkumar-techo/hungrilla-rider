import React from "react";
import { StyleSheet, Switch, Text, View } from "react-native";
import { theme } from "@/themes";
import LiveBlink from "./LiveBlink";

export interface RiderStatusCardProps {
  riderName?: string;
  isOnline: boolean;
  isToggling?: boolean;
  onToggle: (value: boolean) => void;
}

/**
 * RiderStatusCard
 *
 * Self-contained status card isolating the online/offline switch
 * and greeting. Uses primitive props so React.memo prevents unnecessary re-renders.
 */
function RiderStatusCardComponent({
  riderName = "Delivery Partner",
  isOnline,
  isToggling = false,
  onToggle,
}: RiderStatusCardProps) {
  return (
    <View style={styles.statusCard}>
      <View>
        <Text style={styles.greetingText}>Hi, {riderName} 👋</Text>
        <View style={styles.onlineStatusRow}>
          <LiveBlink
            live={isOnline}
            label="You are online"
            offlineLabel="You are offline"
            color="#10B981"
            offlineColor="#6B7280"
            size={8}
          />
        </View>
      </View>

      <View style={styles.togglePill}>
        <Text
          style={[
            styles.toggleLabel,
            { color: isOnline ? "#059669" : "#6B7280" },
          ]}
        >
          {isOnline ? "ONLINE" : "OFFLINE"}
        </Text>
        <Switch
          value={isOnline}
          onValueChange={onToggle}
          disabled={isToggling}
          trackColor={{ false: "#E5E7EB", true: "#10B981" }}
          thumbColor="#FFFFFF"
        />
      </View>
    </View>
  );
}

export const RiderStatusCard = React.memo(RiderStatusCardComponent);
export default RiderStatusCard;

const styles = StyleSheet.create({
  statusCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  greetingText: {
    fontSize: 16,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },
  onlineStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  togglePill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 24,
    gap: 4,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  toggleLabel: {
    fontSize: 10,
    fontFamily: theme.typography.family.bold,
    letterSpacing: 0.5,
  },
});
