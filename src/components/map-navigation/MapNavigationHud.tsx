import React, { memo } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { formatDistance } from "@/utils/map.utils";
import { MapNavigationHudProps } from "./map-navigation.types";
import { theme } from "@/themes";

export const MapNavigationHud = memo(function MapNavigationHud({
  isPickupPhase,
  destinationName,
  remainingDistanceKm,
  remainingDurationMins,
  speedKmh,
  topInset,
  onBack,
}: MapNavigationHudProps) {
  return (
    <View style={[styles.container, { paddingTop: Math.max(topInset, 16) }]}>
      <View style={styles.hudCard}>
        {/* Back Button */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={onBack}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color="#1E293B" />
        </TouchableOpacity>

        {/* Phase Icon */}
        <View style={styles.iconBox}>
          <Ionicons
            name={isPickupPhase ? "storefront-outline" : "navigate-circle"}
            size={24}
            color="#059669"
          />
        </View>

        {/* Target & ETA info */}
        <View style={styles.textContainer}>
          <Text style={styles.targetSub}>
            {isPickupPhase ? "PICKUP RESTAURANT" : "CUSTOMER DROPOFF"}
          </Text>
          <Text style={styles.targetTitle} numberOfLines={1}>
            {destinationName}
          </Text>
          <Text style={styles.distanceDetail} numberOfLines={1}>
            In {formatDistance(remainingDistanceKm)} • ~{remainingDurationMins} mins
          </Text>
        </View>

        {/* Speedometer Chip */}
        <View style={styles.speedChip}>
          <Text style={styles.speedValue}>{speedKmh}</Text>
          <Text style={styles.speedUnit}>km/h</Text>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    left: 16,
    right: 16,
    zIndex: 20,
  },
  hudCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 12,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#ECFDF5",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  textContainer: {
    flex: 1,
  },
  targetSub: {
    fontSize: 10,
    fontFamily: theme.typography.family.semiBold,
    color: "#059669",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  targetTitle: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: "#0F172A",
    marginTop: 1,
  },
  distanceDetail: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#64748B",
    marginTop: 1,
  },
  speedChip: {
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginLeft: 8,
  },
  speedValue: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: "#0F172A",
    lineHeight: 16,
  },
  speedUnit: {
    fontSize: 9,
    fontFamily: theme.typography.family.medium,
    color: "#64748B",
  },
});
