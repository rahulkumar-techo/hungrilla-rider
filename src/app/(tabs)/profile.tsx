import React, { useCallback, useMemo, useState } from "react";
import { Alert, RefreshControl } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Screen from "@/components/layout/Screen";
import { useUserStore } from "@/store/user.store";
import { useLogout } from "@/hooks/useAuthQuery";
import { useDeleteAccount } from "@/hooks/rider";
import { useRiderEarnings } from "@/hooks/userRider";
import { theme } from "@/themes";
import { RiderEarningsData } from "@/api/rider-api.type";
import {
  EditProfileModal,
  ProfileAccountSection,
  ProfileAllEarningsBanner,
  ProfileListItem,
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
  const [refreshing, setRefreshing] = useState(false);

  const logoutMutation = useLogout();
  const deleteAccountMutation = useDeleteAccount();
  const { bottom: safeBottom } = useSafeAreaInsets();
  const bottomPadding = Math.max(safeBottom, 16) + TAB_BAR_HEIGHT + 24;

  const {
    data: rawEarnings,
    isLoading: isEarningsLoading,
    refetch: refetchEarnings,
  } = useRiderEarnings();

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetchEarnings();
    } finally {
      setRefreshing(false);
    }
  }, [refetchEarnings]);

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

  // Build virtualized list items
  const listData = useMemo<ProfileListItem[]>(() => {
    const items: ProfileListItem[] = [
      { type: "profile_header", id: "profile_header" },
      { type: "role_badge", id: "role_badge" },
      { type: "today_earnings_card", id: "today_earnings_card" },
      {
        type: "today_trips_section_header",
        id: "today_trips_section_header",
        count: todayTrips.length,
      },
    ];

    if (todayTrips.length === 0) {
      items.push({ type: "today_trips_empty", id: "today_trips_empty" });
    } else {
      const len = todayTrips.length;
      todayTrips.forEach((trip, idx) => {
        items.push({
          type: "today_trip_item",
          id: trip.id || `today-trip-${idx}`,
          trip,
          isFirst: idx === 0,
          isLast: idx === len - 1,
        });
      });
    }

    items.push({
      type: "view_all_earnings_banner",
      id: "view_all_earnings_banner",
    });
    items.push({ type: "support_section", id: "support_section" });
    items.push({ type: "account_section", id: "account_section" });

    return items;
  }, [todayTrips]);

  const renderItem = useCallback(
    ({ item }: { item: ProfileListItem }) => {
      switch (item.type) {
        case "profile_header":
          return (
            <UserProfile
              name={user?.name || "Rider Partner"}
              username={user?.phone || "Delivery Executive"}
              avatar={avatarUrl}
              onEditPress={() => setEditModalVisible(true)}
            />
          );

        case "role_badge":
          return <ProfileRoleCard />;

        case "today_earnings_card":
          return (
            <ProfileTodayEarningsCard
              todayEarnings={todayEarnings}
              tripsToday={tripsToday}
              isLoading={isEarningsLoading}
            />
          );

        case "today_trips_section_header":
          return <TodayTripsHeader count={item.count} />;

        case "today_trip_item":
          return (
            <ProfileTodayTripRow
              trip={item.trip}
              isFirst={item.isFirst}
              isLast={item.isLast}
            />
          );

        case "today_trips_empty":
          return <ProfileTodayEmptyState />;

        case "view_all_earnings_banner":
          return <ProfileAllEarningsBanner />;

        case "support_section":
          return <ProfileSupportSection />;

        case "account_section":
          return (
            <ProfileAccountSection
              onLogout={handleLogout}
              onDeleteAccount={handleDeleteAccount}
              isDeleting={deleteAccountMutation.isPending}
            />
          );

        default:
          return null;
      }
    },
    [
      user,
      avatarUrl,
      todayEarnings,
      tripsToday,
      isEarningsLoading,
      handleLogout,
      handleDeleteAccount,
      deleteAccountMutation.isPending,
    ]
  );

  const getItemType = useCallback((item: ProfileListItem) => item.type, []);
  const keyExtractor = useCallback((item: ProfileListItem) => item.id, []);

  const contentContainerStyle = useMemo(
    () => ({
      paddingBottom: bottomPadding,
    }),
    [bottomPadding]
  );

  return (
    <Screen safeArea={["top"]}>
      <FlashList
        data={listData}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        getItemType={getItemType}
        contentContainerStyle={contentContainerStyle}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.primary[500]]}
            tintColor={theme.colors.primary[500]}
          />
        }
      />

      {/* Edit Profile Modal */}
      {user && (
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
