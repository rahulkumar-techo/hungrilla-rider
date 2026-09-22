import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import { theme } from "@/themes";

// Support & Legal Section
export const ProfileSupportSection = React.memo(
  function ProfileSupportSection() {
    return (
      <View style={{ marginTop: 8 }}>
        <Text style={styles.sectionTitle}>Support & Legal</Text>
        <View style={styles.menuCard}>
          <Pressable
            style={({ pressed }) => [
              styles.menuRow,
              pressed && styles.pressedRow,
            ]}
            onPress={() => router.push("/support")}
          >
            <View style={styles.rowLeft}>
              <View style={styles.iconCircle}>
                <Ionicons
                  name="help-circle-outline"
                  size={18}
                  color={theme.colors.text.primary}
                />
              </View>
              <Text style={styles.rowTitle}>Rider Help & Support</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#A1A1AA" />
          </Pressable>
        </View>
      </View>
    );
  }
);

// Account Actions Section
interface ProfileAccountSectionProps {
  onLogout: () => void;
  onDeleteAccount: () => void;
  isDeleting?: boolean;
}

export const ProfileAccountSection = React.memo(
  function ProfileAccountSection({
    onLogout,
    onDeleteAccount,
    isDeleting = false,
  }: ProfileAccountSectionProps) {
    return (
      <View style={{ marginTop: 8 }}>
        <Text style={styles.sectionTitle}>Account Actions</Text>
        <View style={styles.menuCard}>
          <Pressable
            style={({ pressed }) => [
              styles.menuRow,
              pressed && styles.pressedRow,
            ]}
            onPress={onLogout}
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
            style={({ pressed }) => [
              styles.menuRow,
              pressed && styles.pressedRow,
            ]}
            onPress={onDeleteAccount}
            disabled={isDeleting}
          >
            <View style={styles.rowLeft}>
              <View style={[styles.iconCircle, styles.logoutCircle]}>
                <Ionicons name="trash-outline" size={18} color="#DC2626" />
              </View>
              <Text style={[styles.rowTitle, { color: "#DC2626" }]}>
                {isDeleting
                  ? "Deleting Account..."
                  : "Delete Account (Permanently)"}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#A1A1AA" />
          </Pressable>
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  sectionTitle: {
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
    marginTop: 6,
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
