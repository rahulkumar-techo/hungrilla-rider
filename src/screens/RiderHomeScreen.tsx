import Ionicons from "@react-native-vector-icons/ionicons";
import { useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Screen from "@/components/layout/Screen";
import { useUserStore } from "@/store/user.store";
import { theme } from "@/themes";
import GoalProgressCard from "../components/GoalProgressCard";
import LiveBlink from "../components/LiveBlink";
import RiderHeader from "../components/RiderHeader";
import { useRiderEarnings, useRiderStatus } from "../hooks/userRider";

const TAB_BAR_HEIGHT = 64;

export default function RiderHomeScreen() {
  const user = useUserStore((state) => state.user);
  const userIsOnline = user?.isOnline ?? false;
  const [isOnline, setIsOnline] = useState(userIsOnline);
  const [prevUserOnline, setPrevUserOnline] = useState(userIsOnline);

  if (userIsOnline !== prevUserOnline) {
    setPrevUserOnline(userIsOnline);
    setIsOnline(userIsOnline);
  }

  const [depositAmount, setDepositAmount] = useState("");
  const { bottom: safeBottom } = useSafeAreaInsets();
  const bottomPadding = Math.max(safeBottom, 16) + TAB_BAR_HEIGHT + 24;

  const { isLoading, data: earnedData } = useRiderEarnings();
  const { mutate: toggleStatus } = useRiderStatus();


  const handleToggle = (value: boolean) => {
    setIsOnline(value); // ✅ optimistic UI update with the NEW value
    if (!user?.id) return;

    toggleStatus(
      { riderId: user.id, isOnline: value }, // ✅ send the NEW value
      {
        onSuccess: (data) => {
          console.log("Status updated:", data.isOnline);
        },
        onError: (error) => {
          console.log("Failed to update status:", error.message);
          setIsOnline(!value); // ✅ revert based on what we tried to set
        },
      }
    );
  };

  return (
    <Screen safeArea={["top"]}>

      <RiderHeader title="Rider App" />

      <KeyboardAwareScrollView
        contentContainerStyle={[styles.container, { paddingBottom: bottomPadding }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        bottomOffset={60}
      >


        {/* Status Card: Hi, Delivery Partner */}
        <View style={styles.statusCard}>
          <View>
            <Text style={styles.greetingText}>
              Hi, {user?.name || "Delivery Partner"} 👋
            </Text>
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
              onValueChange={handleToggle}
              trackColor={{ false: "#E5E7EB", true: "#10B981" }}
              thumbColor="#FFFFFF"

            />
          </View>
        </View>

        <GoalProgressCard current={14} target={20} bonusAmount={200} />


        {/* CASH TO DEPOSIT Card */}
        <View style={styles.depositCard}>
          <View style={styles.depositHeaderRow}>
            <View>
              <Text style={styles.depositCardLabel}>CASH TO DEPOSIT</Text>
              <Text style={styles.depositAmount}>
                {isLoading ? <ActivityIndicator size={24} /> : earnedData?.codBalance}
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
                placeholder="Max ₹977"
                placeholderTextColor="#9CA3AF"
                value={depositAmount}
                onChangeText={setDepositAmount}
                keyboardType="numeric"
                style={styles.depositInput}
              />
            </View>
            <TouchableOpacity style={styles.depositButton} activeOpacity={0.85}>
              <Text style={styles.depositButtonText}>Deposit</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 2-Column Stats Grid */}
        <View style={styles.statsGrid}>
          {/* Today's Earning */}
          <View style={styles.statCard}>
            <View style={[styles.statIconBadge, { backgroundColor: "#DCFCE7" }]}>
              <Ionicons name="cash-outline" size={18} color="#16A34A" />
            </View>
            <Text style={styles.statHeading}>TODAY</Text>
            <Text style={styles.statValue}>₹0</Text>
            <Text style={styles.statSub}>Unpaid ₹135</Text>
          </View>

          {/* Completed Deliveries */}
          <View style={styles.statCard}>
            <View style={[styles.statIconBadge, { backgroundColor: "#EDE9FE" }]}>
              <Ionicons name="checkmark-circle-outline" size={18} color="#7C3AED" />
            </View>
            <Text style={styles.statHeading}>COMPLETED</Text>
            <Text style={styles.statValue}>0</Text>
            <Text style={styles.statSub}>Deliveries</Text>
          </View>
        </View>

        {/* Incentive Banner */}
        <View style={styles.incentiveCard}>
          <View style={styles.incentiveContent}>
            <Text style={styles.incentiveTitle}>Complete more deliveries</Text>
            <Text style={styles.incentiveSubtitle}>Earn more incentives</Text>

            <TouchableOpacity style={styles.incentiveButton} activeOpacity={0.85}>
              <Text style={styles.incentiveButtonText}>View Incentives</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.giftIconBox}>
            <Ionicons name="gift" size={54} color="#8B5CF6" />
          </View>
        </View>
      </KeyboardAwareScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    gap: 18,
  },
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
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  statusSubtext: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#4B5563",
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
  statsGrid: {
    flexDirection: "row",
    gap: 14,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 6,
  },
  statIconBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  statHeading: {
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
    color: "#6B7280",
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 22,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
    marginTop: 2,
  },
  statSub: {
    fontSize: 12,
    fontFamily: theme.typography.family.medium,
    color: "#9CA3AF",
    marginTop: 4,
  },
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
