import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { EarningsTabType } from "./earnings.types";

interface TabItem {
  id: EarningsTabType;
  label: string;
  icon: any;
}

const TABS: TabItem[] = [
  { id: "trips", label: "Trips", icon: "receipt-outline" },
  { id: "breakdown", label: "Breakdown", icon: "pie-chart-outline" },
  { id: "payouts", label: "Payouts", icon: "card-outline" },
  { id: "deposits", label: "COD Cash", icon: "wallet-outline" },
];

interface EarningsTabBarProps {
  activeTab: EarningsTabType;
  onTabChange: (tab: EarningsTabType) => void;
}

function EarningsTabBar({ activeTab, onTabChange }: EarningsTabBarProps) {
  return (
    <View style={styles.tabContainer}>
      {TABS.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tabBtn, isActive && styles.tabBtnActive]}
            onPress={() => onTabChange(tab.id)}
            activeOpacity={0.7}
          >
            <Ionicons
              name={tab.icon as any}
              size={14}
              color={isActive ? "#FFFFFF" : theme.colors.text.secondary}
            />
            <Text
              style={[
                styles.tabBtnText,
                isActive && styles.tabBtnTextActive,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#E5E7EB",
    borderRadius: 14,
    padding: 4,
    marginBottom: 16,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingVertical: 8,
    borderRadius: 10,
  },
  tabBtnActive: {
    backgroundColor: theme.colors.primary[500],
  },
  tabBtnText: {
    fontSize: 12,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.secondary,
  },
  tabBtnTextActive: {
    color: "#FFFFFF",
    fontFamily: theme.typography.family.bold,
  },
});

export default React.memo(EarningsTabBar);
