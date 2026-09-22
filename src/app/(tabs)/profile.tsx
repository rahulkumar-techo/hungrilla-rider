import React, { useCallback, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Screen from "@/components/layout/Screen";
import UserProfile from "@/components/profile/UserProfile";
import EditProfileModal from "@/components/profile/EditProfileModal";
import { useUserStore } from "@/store/user.store";
import { useLogout } from "@/hooks/useAuthQuery";
import { useDeleteAccount } from "@/hooks/rider";
import { theme } from "@/themes";
import EarningHistory from "@/components/EarningHistory";

const TAB_BAR_HEIGHT = 64;

export default function RiderProfileScreen() {
  const user = useUserStore((state) => state.user);
  const [editModalVisible, setEditModalVisible] = React.useState(false);
  const logoutMutation = useLogout();
  const deleteAccountMutation = useDeleteAccount();
  const { bottom: safeBottom } = useSafeAreaInsets();
  const bottomPadding = Math.max(safeBottom, 16) + TAB_BAR_HEIGHT + 24;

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
  }, [user?.id, deleteAccountMutation]);

  const avatarUrl = user?.profileImage || user?.avatar || user?.avatarUrl;

  return (
    <Screen safeArea={["top"]}>
      <ScrollView
        contentContainerStyle={[styles.container, { paddingBottom: bottomPadding }]}
        showsVerticalScrollIndicator={false}
      >
        <UserProfile
          name={user?.name || "Rider Partner"}
          username={user?.phone || "Delivery Executive"}
          avatar={avatarUrl}
          onEditPress={() => setEditModalVisible(true)}
        />

        {/* Rider Status Badge */}
        <View style={styles.roleCard}>
          <View style={styles.roleIconBox}>
            <Ionicons name="shield-checkmark" size={22} color={theme.colors.primary[500]} />
          </View>
          <View style={styles.roleInfo}>
            <Text style={styles.roleTitle}>Verified Delivery Partner</Text>
            <Text style={styles.roleSub}>Hungrilla Express Fleet</Text>
          </View>
        </View>

        {/* Earnings History */}
        <Text style={styles.sectionTitle}>Earnings History</Text>
        <EarningHistory />

        {/* Support */}
        <Text style={styles.sectionTitle}>Support & Legal</Text>
        <View style={styles.menuCard}>
          <Pressable
            style={({ pressed }) => [styles.menuRow, pressed && styles.pressedRow]}
            onPress={() => router.push("/support")}
          >
            <View style={styles.rowLeft}>
              <View style={styles.iconCircle}>
                <Ionicons name="help-circle-outline" size={18} color={theme.colors.text.primary} />
              </View>
              <Text style={styles.rowTitle}>Rider Help & Support</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#A1A1AA" />
          </Pressable>
        </View>

        {/* Account Actions */}
        <Text style={styles.sectionTitle}>Account Actions</Text>
        <View style={styles.menuCard}>
          <Pressable
            style={({ pressed }) => [styles.menuRow, pressed && styles.pressedRow]}
            onPress={handleLogout}
          >
            <View style={styles.rowLeft}>
              <View style={[styles.iconCircle, styles.logoutCircle]}>
                <Ionicons name="log-out-outline" size={18} color="#EF4444" />
              </View>
              <Text style={[styles.rowTitle, styles.logoutText]}>Log Out</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#A1A1AA" />
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.menuRow, pressed && styles.pressedRow]}
            onPress={handleDeleteAccount}
            disabled={deleteAccountMutation.isPending}
          >
            <View style={styles.rowLeft}>
              <View style={[styles.iconCircle, styles.logoutCircle]}>
                <Ionicons name="trash-outline" size={18} color="#DC2626" />
              </View>
              <Text style={[styles.rowTitle, { color: "#DC2626" }]}>
                {deleteAccountMutation.isPending ? "Deleting Account..." : "Delete Account (Permanently)"}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#A1A1AA" />
          </Pressable>
        </View>
      </ScrollView>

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

const styles = StyleSheet.create({
  container: {
    paddingBottom: theme.spacing[10],
  },
  roleCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.surface.primary,
    marginHorizontal: theme.layout.screenPadding,
    marginTop: theme.spacing[3],
    marginBottom: theme.spacing[2],
    padding: theme.spacing[3],
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    gap: 12,
  },
  roleIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primary[50],
    justifyContent: "center",
    alignItems: "center",
  },
  roleInfo: {
    flex: 1,
  },
  roleTitle: {
    fontSize: 14,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.primary,
  },
  roleSub: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  sectionTitle: {
    marginTop: 18,
    marginBottom: 6,
    paddingHorizontal: theme.layout.screenPadding,
    fontFamily: theme.typography.family.bold,
    fontSize: 11,
    color: theme.colors.text.secondary,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  menuCard: {
    backgroundColor: theme.colors.surface.primary,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.border.light,
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: theme.layout.screenPadding,
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F4F4F5",
    justifyContent: "center",
    alignItems: "center",
  },
  logoutCircle: {
    backgroundColor: "#FEF2F2",
  },
  rowTitle: {
    fontFamily: theme.typography.family.medium,
    fontSize: 14,
    color: theme.colors.text.primary,
  },
  logoutText: {
    color: "#EF4444",
  },
  pressedRow: {
    backgroundColor: "#F4F4F5",
  },
});
