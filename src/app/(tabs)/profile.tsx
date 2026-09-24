import React, { useCallback, useMemo, useState } from "react";
import { Alert, ScrollView } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Screen from "@/components/layout/Screen";
import { useUserStore } from "@/store/user.store";
import { useLogout } from "@/hooks/useAuthQuery";
import { useDeleteAccount } from "@/hooks/rider";
import { useRiderEarnings } from "@/hooks/userRider";
import { RiderEarningsData } from "@/api/rider-api.type";
import {
  EditProfileModal,
  ProfileAccountSection,
  ProfileAllEarningsBanner,
  ProfileRoleCard,
  ProfileSupportSection,
  ProfileTodayEarningsCard,
  ProfileTodayEmptyState,
  ProfileTodayTripRow,
  TodayTripsHeader,
  UserProfile,
} from "@/components/profile";

const TAB_BAR_HEIGHT = 64;

export default function RiderProfileScreen() {
  const user = useUserStore((state) => state.user);
  const [editModalVisible, setEditModalVisible] = useState(false);

  const logoutMutation = useLogout();
  const deleteAccountMutation = useDeleteAccount();
  const { bottom: safeBottom } = useSafeAreaInsets();
  const bottomPadding = Math.max(safeBottom, 16) + TAB_BAR_HEIGHT + 24;

  const {
    data: rawEarnings,
    isLoading: isEarningsLoading,
  } = useRiderEarnings();



  const handleLogout = useCallback(async () => {
    try {
      await logoutMutation.mutateAsync();
      router.replace("/(auth)/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }, [logoutMutation]);

  const handleDeleteAccount = useCallback(() => {
    if (!user?.id) return;

    Alert.alert(
      "Delete Account",
      "Are you sure you want to permanently delete your delivery partner account? This action cannot be undone and will delete all personal data.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Permanently Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteAccountMutation.mutateAsync(user.id);
              router.replace("/(auth)/login");
            } catch (err: any) {
              Alert.alert(
                "Error",
                err?.response?.data?.message || "Failed to delete account. Please try again."
              );
            }
          },
        },
      ]
    );
  }, [user, deleteAccountMutation]);

  const earnings: RiderEarningsData | undefined =
    rawEarnings?.earnings ||
    rawEarnings?.data ||
    (rawEarnings?.totalEarnings !== undefined ? (rawEarnings as any) : undefined);

  const todayEarnings = earnings?.todayEarnings ?? 0;
  const tripsToday = earnings?.totalTripsToday ?? earnings?.completedToday ?? 0;

  // Filter only today's trips
  const todayTrips = useMemo(() => {
    const rawList =
      Array.isArray(earnings?.recentEarnings) && earnings.recentEarnings.length > 0
        ? earnings.recentEarnings
        : Array.isArray(earnings?.trips)
          ? earnings.trips
          : [];
    const now = new Date();
    return rawList
      .filter((trip) => {
        if (!trip?.createdAt) return false;
        const d = new Date(trip.createdAt);
        if (isNaN(d.getTime())) return false;
        return (
          d.getDate() === now.getDate() &&
          d.getMonth() === now.getMonth() &&
          d.getFullYear() === now.getFullYear()
        );
      })
      .sort(
        (a, b) =>
          new Date(b?.createdAt ?? 0).getTime() -
          new Date(a?.createdAt ?? 0).getTime()
      );
  }, [earnings]);

  const avatarUrl = user?.profileImage || user?.avatar || user?.avatarUrl;

  return (
    <Screen safeArea={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomPadding }}
        scrollEventThrottle={16}
        decelerationRate="normal"
        overScrollMode="never"
        removeClippedSubviews
        keyboardShouldPersistTaps="handled"
      >
        <UserProfile
          name={user?.name || "Rider Partner"}
          username={user?.phone || "Delivery Executive"}
          avatar={avatarUrl}
          onEditPress={() => setEditModalVisible(true)}
        />

        <ProfileRoleCard />

        <ProfileTodayEarningsCard
          todayEarnings={todayEarnings}
          tripsToday={tripsToday}
          isLoading={isEarningsLoading}
        />

        <TodayTripsHeader count={todayTrips.length} />

        {todayTrips.length === 0 ? (
          <ProfileTodayEmptyState />
        ) : (
          todayTrips.map((trip, idx) => (
            <ProfileTodayTripRow
              key={trip.id || `today-trip-${idx}`}
              trip={trip}
              isFirst={idx === 0}
              isLast={idx === todayTrips.length - 1}
            />
          ))
        )}

        <ProfileAllEarningsBanner />
        <ProfileSupportSection />
        <ProfileAccountSection
          onLogout={handleLogout}
          onDeleteAccount={handleDeleteAccount}
          isDeleting={deleteAccountMutation.isPending}
        />
      </ScrollView>

      {/* Lazy-mount Edit Profile Modal only when opened */}
      {editModalVisible && user && (
        <EditProfileModal
          visible={editModalVisible}
          onClose={() => setEditModalVisible(false)}
          userId={user.id || (user as any)._id}
          initialName={user.name || ""}
          initialPhone={user.phone || ""}
          initialProfileImage={avatarUrl || ""}
        />
      )}
    </Screen>
  );
}
