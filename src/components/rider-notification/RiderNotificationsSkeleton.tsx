import React from "react";
import { StyleSheet, View } from "react-native";
import { theme } from "@/themes";
import Screen from "../layout/Screen";

export function NotificationCardSkeleton() {
  return (
    <View style={styles.cardSkeleton}>
      {/* Icon Badge Mock */}
      <View style={styles.iconMock} />

      {/* Content Mock */}
      <View style={styles.contentMock}>
        <View style={styles.headerRowMock}>
          <View style={[styles.barMock, { width: "55%", height: 14 }]} />
          <View style={[styles.barMock, { width: "20%", height: 10 }]} />
        </View>

        <View style={[styles.barMock, { width: "90%", height: 12, marginTop: 4 }]} />
        <View style={[styles.barMock, { width: "70%", height: 12, marginTop: 4 }]} />

        <View style={styles.badgeRowMock}>
          <View style={[styles.barMock, { width: 70, height: 16, borderRadius: 6 }]} />
          <View style={[styles.barMock, { width: 50, height: 16, borderRadius: 6 }]} />
        </View>
      </View>
    </View>
  );
}

export default function RiderNotificationsSkeleton() {
  return (
    <Screen safeArea={["top"]} backgroundColor={theme.colors.background.primary}>
      {/* 1. Header Mock */}
      <View style={styles.headerMock}>
        <View style={styles.backButtonMock} />
        <View style={[styles.barMock, { width: 140, height: 20 }]} />
        <View style={[styles.barMock, { width: 80, height: 14 }]} />
      </View>

      {/* 2. Filter Pills Mock */}
      <View style={styles.pillsMock}>
        <View style={[styles.pillMock, { width: 60 }]} />
        <View style={[styles.pillMock, { width: 80 }]} />
        <View style={[styles.pillMock, { width: 75 }]} />
      </View>

      {/* 3. Skeleton Cards List */}
      <View style={styles.listContainer}>
        <NotificationCardSkeleton />
        <NotificationCardSkeleton />
        <NotificationCardSkeleton />
        <NotificationCardSkeleton />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerMock: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  backButtonMock: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F3F4F6",
  },
  pillsMock: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  pillMock: {
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 10,
  },
  cardSkeleton: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    ...theme.shadow.sm,
  },
  iconMock: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#F3F4F6",
  },
  contentMock: {
    flex: 1,
    gap: 3,
  },
  headerRowMock: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  badgeRowMock: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
  },
  barMock: {
    backgroundColor: "#F3F4F6",
    borderRadius: 4,
  },
});
