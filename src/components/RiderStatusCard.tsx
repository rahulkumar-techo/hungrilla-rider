import React from "react";
import { Platform, StyleSheet, Switch, Text, View } from "react-native";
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
      <View style={styles.greetingSection}>
        <Text style={styles.greetingText} numberOfLines={1} ellipsizeMode="tail">
          Hi, {riderName} 👋
        </Text>
        <View style={styles.onlineStatusRow}>
          <LiveBlink
            live={isOnline}
            label="Online"
            offlineLabel="Offline"
            color="#10B981"
            offlineColor="#6B7280"
            size={7}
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
          style={
            Platform.OS === "android"
              ? { transform: [{ scaleX: 0.82 }, { scaleY: 0.82 }], marginVertical: -4, marginRight: -2 }
              : { transform: [{ scaleX: 0.78 }, { scaleY: 0.78 }], marginVertical: -4 }
          }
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
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    gap: 8,
  },
  greetingSection: {
    flex: 1,
    minWidth: 0,
    justifyContent: "center",
  },
  greetingText: {
    fontSize: 15,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },
  onlineStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 3,
  },
  togglePill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    paddingLeft: 8,
    paddingRight: 4,
    paddingVertical: 2,
    borderRadius: 20,
    gap: 4,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    flexShrink: 0,
  },
  toggleLabel: {
    fontSize: 10,
    fontFamily: theme.typography.family.bold,
    letterSpacing: 0.4,
  },
});
