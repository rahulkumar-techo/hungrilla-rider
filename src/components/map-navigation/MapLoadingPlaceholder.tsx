import React, { useEffect, useRef } from "react";
import {
  ActivityIndicator,
  Animated,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";

export const MapLoadingPlaceholder = React.memo(function MapLoadingPlaceholder() {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.15,
          duration: 900,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [pulseAnim]);

  return (
    <View style={styles.container}>
      {/* Grid Pattern Background Hint */}
      <View style={styles.gridOverlay} />

      {/* Central Radar Pulse */}
      <View style={styles.centerBox}>
        <Animated.View
          style={[
            styles.radarRing,
            { transform: [{ scale: pulseAnim }] },
          ]}
        />
        <View style={styles.iconCircle}>
          <Ionicons name="navigate" size={26} color="#059669" />
        </View>
        <ActivityIndicator
          size="small"
          color="#059669"
          style={styles.spinner}
        />
        <Text style={styles.loadingText}>Loading Live GPS Map...</Text>
      </View>
    </View>
  );
});

export default MapLoadingPlaceholder;

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 0,
  },
  gridOverlay: {
    ...StyleSheet.absoluteFill,
    opacity: 0.05,
    backgroundColor: "#CBD5E1",
  },
  centerBox: {
    alignItems: "center",
    justifyContent: "center",
  },
  radarRing: {
    position: "absolute",
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "rgba(5, 150, 105, 0.12)",
    borderWidth: 1.5,
    borderColor: "rgba(5, 150, 105, 0.3)",
  },
  iconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  spinner: {
    marginTop: 14,
  },
  loadingText: {
    marginTop: 8,
    fontSize: 12,
    fontFamily: theme.typography.family.medium,
    color: "#64748B",
  },
});
