import React, { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppPermissions } from "@/hooks/useAppPermissions";
import { useUserStore } from "@/store/user.store";
import { theme } from "@/themes";

export default function GlobalPermissionPrompt() {
  const insets = useSafeAreaInsets();
  const user = useUserStore((state) => state.user);

  const [dismissedTemporarily, setDismissedTemporarily] = useState(false);

  const {
    locationGranted,
    notificationGranted,
    locationCanAskAgain,
    notificationCanAskAgain,
    isRequestingLocation,
    isRequestingNotification,
    allGranted,
    requestLocationPermission,
    requestNotificationPermission,
    openAppSettings,
  } = useAppPermissions();

  // If user is not logged in or all permissions are granted, do not display
  if (!user || allGranted) {
    return null;
  }

  // If temporarily dismissed in current session, hide until app reopens or user triggers
  if (dismissedTemporarily) {
    return null;
  }

  const bottomPadding = Math.max(insets.bottom, 16) + 12;

  return (
    <Modal
      visible={!allGranted}
      transparent
      animationType="slide"
      onRequestClose={() => setDismissedTemporarily(true)}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => setDismissedTemporarily(true)}
        />

        <View style={[styles.sheet, { paddingBottom: bottomPadding }]}>
          {/* Top Indicator */}
          <View style={styles.dragHandle} />

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.headerBadge}>
                <Text style={styles.headerBadgeText}>DELIVERY ESSENTIALS</Text>
              </View>
              <Text style={styles.title}>Enable Permissions</Text>
              <Text style={styles.subtitle}>
                To receive broadcast offers and start delivering orders, please allow the following permissions:
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setDismissedTemporarily(true)}
              style={styles.closeBtn}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Ionicons name="close" size={20} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            bounces={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Location Permission Card */}
            {!locationGranted && (
              <View style={styles.permissionCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.iconCircle}>
                    <Ionicons
                      name="location-sharp"
                      size={34}
                      color={theme.colors.primary[500]}
                    />
                  </View>
                  <View style={styles.cardInfo}>
                    <View style={styles.cardTagRow}>
                      <Text style={styles.cardTag}>MANDATORY</Text>
                    </View>
                    <Text style={styles.cardTitle}>Device Location</Text>
                    <Text style={styles.cardDesc}>
                      Required to receive nearby pickup offers and provide live GPS tracking to restaurants & customers.
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={
                    locationCanAskAgain
                      ? requestLocationPermission
                      : openAppSettings
                  }
                  disabled={isRequestingLocation}
                  activeOpacity={0.85}
                >
                  {isRequestingLocation ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <View style={styles.btnRow}>
                      <Text style={styles.actionBtnText}>
                        {locationCanAskAgain
                          ? "Allow Location Access"
                          : "Open Settings"}
                      </Text>
                      <Ionicons
                        name={
                          locationCanAskAgain
                            ? "chevron-forward"
                            : "settings-outline"
                        }
                        size={16}
                        color="#FFFFFF"
                      />
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            )}

            {/* Notification Permission Card */}
            {!notificationGranted && (
              <View style={styles.permissionCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.iconCircle}>
                    <Ionicons
                      name="notifications-sharp"
                      size={34}
                      color={theme.colors.primary[500]}
                    />
                  </View>
                  <View style={styles.cardInfo}>
                    <View style={styles.cardTagRow}>
                      <Text style={styles.cardTag}>MANDATORY</Text>
                    </View>
                    <Text style={styles.cardTitle}>Order Sound & Alerts</Text>
                    <Text style={styles.cardDesc}>
                      Never miss high-earning deliveries! Get instant loud ringtone alerts when orders are broadcasted.
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={
                    notificationCanAskAgain
                      ? requestNotificationPermission
                      : openAppSettings
                  }
                  disabled={isRequestingNotification}
                  activeOpacity={0.85}
                >
                  {isRequestingNotification ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <View style={styles.btnRow}>
                      <Text style={styles.actionBtnText}>
                        {notificationCanAskAgain
                          ? "Allow Notifications"
                          : "Open Settings"}
                      </Text>
                      <Ionicons
                        name={
                          notificationCanAskAgain
                            ? "chevron-forward"
                            : "settings-outline"
                        }
                        size={16}
                        color="#FFFFFF"
                      />
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            )}

            {/* Subtle dismiss option */}
            <TouchableOpacity
              style={styles.dismissBtn}
              onPress={() => setDismissedTemporarily(true)}
              activeOpacity={0.7}
            >
              <Text style={styles.dismissBtnText}>I&apos;ll do this later</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.55)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 10,
    maxHeight: "88%",
    ...theme.shadow.lg,
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#E5E7EB",
    alignSelf: "center",
    marginBottom: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  headerLeft: {
    flex: 1,
    marginRight: 10,
  },
  headerBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#FFF5ED",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: "#FFE7D2",
  },
  headerBadgeText: {
    fontSize: 10,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.primary[600],
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 19,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12.5,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
    lineHeight: 18,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 2,
  },
  scrollContent: {
    paddingTop: 4,
    gap: 14,
  },
  permissionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1.5,
    borderColor: "#FFD0A6",
    ...theme.shadow.sm,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    marginBottom: 14,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#FFF5ED",
    borderWidth: 1.5,
    borderColor: "#FFD0A6",
    justifyContent: "center",
    alignItems: "center",
  },
  cardInfo: {
    flex: 1,
  },
  cardTagRow: {
    alignSelf: "flex-start",
    backgroundColor: "#FEF2F2",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
    marginBottom: 4,
  },
  cardTag: {
    fontSize: 9.5,
    fontFamily: theme.typography.family.bold,
    color: "#DC2626",
    letterSpacing: 0.5,
  },
  cardTitle: {
    fontSize: 16,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
    marginBottom: 3,
  },
  cardDesc: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#4B5563",
    lineHeight: 17,
  },
  actionBtn: {
    backgroundColor: theme.colors.primary[500],
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  btnRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  actionBtnText: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
  dismissBtn: {
    alignItems: "center",
    paddingVertical: 8,
    marginTop: 2,
  },
  dismissBtnText: {
    fontSize: 13,
    fontFamily: theme.typography.family.medium,
    color: "#9CA3AF",
  },
});
