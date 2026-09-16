import React from "react";
import { View, StyleSheet, ActivityIndicator } from "react-native";
import { theme } from "@/themes";
import Screen from "./Screen";

interface ScreenPlaceholderProps {
  /** Shows a centered activity spinner if true. Turn off if using pure skeleton style. */
  showSpinner?: boolean;
}

/**
 * ScreenPlaceholder
 *
 * Ultra-lightweight structural placeholder displayed during fast screen transitions.
 * Perfectly aligns with the safe area and Hungrilla Rider layout to eliminate visual layout shifts.
 */
export default function ScreenPlaceholder({ showSpinner = false }: ScreenPlaceholderProps) {
  return (
    <Screen safeArea={["top"]} backgroundColor={theme.colors.background.primary}>
      {/* 1. Header Mock (Title + Notification Icon) */}
      <View style={styles.headerMock}>
        <View style={styles.titleMock} />
        <View style={styles.iconMock} />
      </View>

      {/* 2. Content Mock Cards */}
      <View style={styles.container}>
        {/* Top Status Card Mock */}
        <View style={styles.cardMock}>
          <View style={styles.row}>
            <View style={styles.avatarMock} />
            <View style={styles.textGroup}>
              <View style={[styles.barMock, { width: "65%", height: 16 }]} />
              <View style={[styles.barMock, { width: "40%", height: 10, marginTop: 6 }]} />
            </View>
          </View>
        </View>

        {/* Hero Summary / Goal Progress Mock */}
        <View style={styles.heroCardMock}>
          <View style={[styles.barMock, { width: "50%", height: 14 }]} />
          <View style={[styles.barMock, { width: "80%", height: 28, marginTop: 10 }]} />
          <View style={[styles.progressBarMock, { marginTop: 14 }]} />
        </View>

        {/* 2-Column Stats Grid Mock */}
        <View style={styles.gridContainerMock}>
          <View style={styles.gridCardMock}>
            <View style={styles.gridIconBadgeMock} />
            <View style={[styles.barMock, { width: "50%", height: 10, marginTop: 8 }]} />
            <View style={[styles.barMock, { width: "70%", height: 18, marginTop: 6 }]} />
          </View>
          <View style={styles.gridCardMock}>
            <View style={styles.gridIconBadgeMock} />
            <View style={[styles.barMock, { width: "50%", height: 10, marginTop: 8 }]} />
            <View style={[styles.barMock, { width: "70%", height: 18, marginTop: 6 }]} />
          </View>
        </View>

        {/* Optional Spinner */}
        {showSpinner && (
          <View style={styles.spinnerWrapper}>
            <ActivityIndicator size="small" color={theme.colors.primary[500]} />
          </View>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerMock: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  titleMock: {
    width: 130,
    height: 24,
    borderRadius: 8,
    backgroundColor: "#E5E7EB",
  },
  iconMock: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#E5E7EB",
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    gap: 16,
  },
  cardMock: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  heroCardMock: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatarMock: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
  },
  textGroup: {
    flex: 1,
  },
  barMock: {
    backgroundColor: "#F3F4F6",
    borderRadius: 6,
  },
  progressBarMock: {
    width: "100%",
    height: 8,
    borderRadius: 4,
    backgroundColor: "#F3F4F6",
  },
  gridContainerMock: {
    flexDirection: "row",
    gap: 14,
  },
  gridCardMock: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    elevation: 1,
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  gridIconBadgeMock: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
  },
  spinnerWrapper: {
    paddingVertical: 16,
    justifyContent: "center",
    alignItems: "center",
  },
});
