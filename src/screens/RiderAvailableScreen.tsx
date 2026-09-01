import React from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Screen from "@/components/layout/Screen";
import { theme } from "@/themes";
import { useUserStore } from "@/store/user.store";
import RiderHeader from "../components/RiderHeader";
import BroadcastOrderCard from "../components/BroadcastOrderCard";
import LiveBlink from "../components/LiveBlink";
import { useRiderSocket } from "../hooks/useRiderSocket";

const TAB_BAR_HEIGHT = 64;

/**
 * RiderAvailableScreen
 *
 * Real-time Available Offers Screen for Delivery Partners.
 * Subscribes to live `rider:broadcast` events via Socket.IO:
 * - Displays active order broadcast cards with 30s countdown progress
 * - Supports one-tap Accept (`POST /orders/:id/accept-broadcast`) or Dismiss
 * - Shows live radar waiting state when no offers are active
 */
export default function RiderAvailableScreen() {
  const user = useUserStore((state) => state.user);
  const isOnline = user?.isOnline ?? false;
  const { bottom: safeBottom } = useSafeAreaInsets();
  const bottomPadding = Math.max(safeBottom, 16) + TAB_BAR_HEIGHT + 24;

  const { broadcastOffers, acceptOffer, declineOffer } = useRiderSocket();

  return (
    <Screen safeArea={["top"]}>
      {/* Header */}
      <RiderHeader title="Available Offers"  />

      {/* Online Status Pill */}
      <View style={styles.statusPillContainer}>
        <View style={styles.statusPill}>
          <LiveBlink
            live={isOnline}
            label="Online & Searching"
            offlineLabel="Offline (Go Online on Home)"
            color="#10B981"
            offlineColor="#6B7280"
            size={8}
          />
        </View>
        <Text style={styles.offersCountText}>
          {broadcastOffers.length}{" "}
          {broadcastOffers.length === 1 ? "Offer" : "Offers"} Active
        </Text>
      </View>

      {broadcastOffers.length === 0 ? (
        // Empty / Waiting State
        <View style={styles.emptyContainer}>
          <View style={styles.radarCircleOuter}>
            <View style={styles.radarCircleInner}>
              <Ionicons
                name="bicycle-outline"
                size={38}
                color={isOnline ? theme.colors.primary[500] : "#9CA3AF"}
              />
            </View>
          </View>

          <Text style={styles.emptyTitle}>
            {isOnline ? "Looking for nearby orders..." : "You are currently offline"}
          </Text>
          <Text style={styles.emptySubtitle}>
            {isOnline
              ? "New delivery offers within your radius will appear here in real-time with a 30-second accept window."
              : "Switch your status to Online from the Home tab to start receiving delivery requests."}
          </Text>
        </View>
      ) : (
        // List of Broadcast Offer Cards
        <FlatList
          data={broadcastOffers}
          keyExtractor={(item) => item.order.id}
          renderItem={({ item }) => (
            <BroadcastOrderCard
              data={item}
              onAccept={acceptOffer}
              onDecline={declineOffer}
            />
          )}
          contentContainerStyle={[
            styles.listContainer,
            { paddingBottom: bottomPadding },
          ]}
          showsVerticalScrollIndicator={false}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  statusPillContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
  },
  offersCountText: {
    fontSize: 12,
    fontFamily: theme.typography.family.semiBold,
    color: "#6B7280",
  },
  listContainer: {
    paddingVertical: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 36,
    gap: 12,
  },
  radarCircleOuter: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  radarCircleInner: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    ...theme.shadow.sm,
  },
  emptyTitle: {
    fontSize: 17,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 13,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 19,
  },
});