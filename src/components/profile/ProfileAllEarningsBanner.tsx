import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { router } from "expo-router";
import { theme } from "@/themes";

function ProfileAllEarningsBanner() {
  const handlePress = React.useCallback(() => {
    router.push("/earnings" as any);
  }, []);

  return (
    <TouchableOpacity
      style={styles.allEarningsBanner}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <View style={styles.bannerLeft}>
        <View style={styles.bannerIconBox}>
          <Ionicons name="wallet" size={20} color="#059669" />
        </View>
        <View style={styles.bannerInfo}>
          <Text style={styles.bannerTitle}>All Earnings & Settlements</Text>
          <Text style={styles.bannerSub}>
            View full history, breakdown, payouts & COD
          </Text>
        </View>
      </View>
      <Ionicons
        name="chevron-forward"
        size={18}
        color={theme.colors.primary[600]}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  allEarningsBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#ECFDF5",
    marginHorizontal: theme.layout.screenPadding,
    marginTop: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  bannerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  bannerIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#D1FAE5",
    justifyContent: "center",
    alignItems: "center",
  },
  bannerInfo: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
    color: "#065F46",
  },
  bannerSub: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: "#047857",
    marginTop: 1,
  },
});

export default React.memo(ProfileAllEarningsBanner);
