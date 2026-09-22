import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";

function ProfileTodayEmptyState() {
  return (
    <View style={styles.emptyTripsCard}>
      <Ionicons
        name="bicycle-outline"
        size={28}
        color={theme.colors.text.disabled}
      />
      <Text style={styles.emptyTripsTitle}>No trips completed today</Text>
      <Text style={styles.emptyTripsSub}>
        Orders you deliver today will show up here in real-time.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  emptyTripsCard: {
    backgroundColor: theme.colors.surface.primary,
    marginHorizontal: theme.layout.screenPadding,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  emptyTripsTitle: {
    fontSize: 13,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.primary,
  },
  emptyTripsSub: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    textAlign: "center",
  },
});

export default React.memo(ProfileTodayEmptyState);
