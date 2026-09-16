import React from "react";
import {
  Platform,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import LiveBlink from "../LiveBlink";
import { theme } from "@/themes";

export interface RiderStatusCardProps {
  userName?: string;
  isOnline: boolean;
  activeBreakUntil: string | null;
  onToggleOnline: (value: boolean) => void;
  onOpenBreakModal: () => void;
}

export default function RiderStatusCard({
  userName = "Delivery Partner",
  isOnline,
  activeBreakUntil,
  onToggleOnline,
  onOpenBreakModal,
}: RiderStatusCardProps) {
  return (
    <View style={styles.statusCard}>
      <View style={styles.greetingSection}>
        <Text style={styles.greetingText} numberOfLines={1} ellipsizeMode="tail">
          Hi, {userName} 👋
        </Text>
        <View style={styles.onlineStatusRow}>
          <LiveBlink
            live={isOnline && !activeBreakUntil}
            label="Online"
            offlineLabel={activeBreakUntil ? "On break" : "Offline"}
            color="#10B981"
            offlineColor="#6B7280"
            size={7}
          />
        </View>
      </View>

      <View style={styles.statusActionGroup}>
        {isOnline && !activeBreakUntil && (
          <TouchableOpacity
            style={styles.breakBtn}
            onPress={onOpenBreakModal}
            activeOpacity={0.8}
          >
            <Ionicons name="cafe-outline" size={13} color="#D97706" />
            <Text style={styles.breakBtnText}>Break</Text>
          </TouchableOpacity>
        )}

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
            onValueChange={onToggleOnline}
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
    </View>
  );
}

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
  statusActionGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  breakBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  breakBtnText: {
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
    color: "#B45309",
  },
  togglePill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderRadius: 20,
    paddingLeft: 8,
    paddingRight: 3,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 2,
  },
  toggleLabel: {
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
    letterSpacing: 0.5,
  },
});
