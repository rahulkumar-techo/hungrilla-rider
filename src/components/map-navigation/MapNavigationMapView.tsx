import React, { memo } from "react";
import { StyleSheet, View } from "react-native";
import MapView, { Marker, Polyline, PROVIDER_DEFAULT } from "react-native-maps";
import Ionicons from "@react-native-vector-icons/ionicons";
import { MapNavigationMapViewProps } from "./map-navigation.types";

export const MapNavigationMapView = memo(function MapNavigationMapView({
  mapRef,
  riderLocation,
  destinationCoords,
  routePoints,
  heading,
  isPickupPhase,
  destinationName,
  destinationAddress,
}: MapNavigationMapViewProps) {
  return (
    <MapView
      ref={mapRef}
      style={StyleSheet.absoluteFill}
      provider={PROVIDER_DEFAULT}
      initialRegion={{
        latitude: riderLocation.latitude,
        longitude: riderLocation.longitude,
        latitudeDelta: 0.015,
        longitudeDelta: 0.015,
      }}
      showsUserLocation={false}
      showsMyLocationButton={false}
      showsCompass={false}
      rotateEnabled={true}
      pitchEnabled={false}
    >
      {/* Active Navigation Polyline Route */}
      <Polyline
        coordinates={routePoints}
        strokeColor="#059669"
        strokeWidth={5}
        lineDashPattern={[0]}
      />
      {/* Outer Glow Line */}
      <Polyline
        coordinates={routePoints}
        strokeColor="rgba(16, 185, 129, 0.25)"
        strokeWidth={10}
      />

      {/* Destination Marker */}
      <Marker
        coordinate={destinationCoords}
        title={destinationName}
        description={destinationAddress}
        anchor={{ x: 0.5, y: 0.5 }}
      >
        <View style={styles.destinationPinContainer}>
          <View
            style={[
              styles.destinationPinBox,
              { backgroundColor: isPickupPhase ? "#D97706" : "#2563EB" },
            ]}
          >
            <Ionicons
              name={isPickupPhase ? "storefront" : "person"}
              size={18}
              color="#FFFFFF"
            />
          </View>
          <View
            style={[
              styles.destinationPinArrow,
              { borderTopColor: isPickupPhase ? "#D97706" : "#2563EB" },
            ]}
          />
        </View>
      </Marker>

      {/* Rider Live Vehicle Marker */}
      <Marker
        coordinate={riderLocation}
        anchor={{ x: 0.5, y: 0.5 }}
        flat
        rotation={heading}
      >
        <View style={styles.riderMarkerWrapper}>
          <View style={styles.riderVehicleBox}>
            <Ionicons name="bicycle" size={18} color="#FFFFFF" />
          </View>
        </View>
      </Marker>
    </MapView>
  );
});

export default MapNavigationMapView;

const styles = StyleSheet.create({
  destinationPinContainer: {
    alignItems: "center",
  },
  destinationPinBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  destinationPinArrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderStyle: "solid",
    backgroundColor: "transparent",
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
  },
  riderMarkerWrapper: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(16, 185, 129, 0.2)",
  },
  riderVehicleBox: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#059669",
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
  },
});
