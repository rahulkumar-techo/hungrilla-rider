import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { DeliveryOrderItem } from "@/api/rider-api.type";

interface DeliveredSheetItemsProps {
  items?: DeliveryOrderItem[];
}

export default function DeliveredSheetItems({ items }: DeliveredSheetItemsProps) {
  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeader}>
        <Ionicons name="fast-food-outline" size={20} color={theme.colors.primary[500]} />
        <Text style={styles.sectionHeading}>Items Ordered ({items?.length || 0})</Text>
      </View>

      {items && items.length > 0 ? (
        items.map((item: DeliveryOrderItem, idx: number) => {
          const itemTotal = item.price * item.quantity;
          const isVeg = item.vegOrNonVeg === "Veg" || (item as any).isVeg === true;
          return (
            <View key={item.id || idx}>
              <View style={styles.itemRow}>
                {item.image ? (
                  <Image source={{ uri: item.image }} style={styles.itemImage} />
                ) : (
                  <View style={styles.itemPlaceholderImage}>
                    <Ionicons name="restaurant-outline" size={16} color={theme.colors.text.disabled} />
                  </View>
                )}

                <View style={styles.itemMiddle}>
                  <View style={styles.vegTagRow}>
                    <View
                      style={[
                        styles.vegIndicator,
                        { borderColor: isVeg ? "#16A34A" : "#DC2626" },
                      ]}
                    >
                      <View
                        style={[
                          styles.vegDot,
                          { backgroundColor: isVeg ? "#16A34A" : "#DC2626" },
                        ]}
                      />
                    </View>
                    <Text style={styles.itemName} numberOfLines={1}>
                      {item.name}
                    </Text>
                  </View>
                  <Text style={styles.itemQuantityPrice}>
                    ₹{item.price} × {item.quantity}
                  </Text>
                </View>

                <Text style={styles.itemTotalPrice}>₹{itemTotal}</Text>
              </View>

              {idx < items.length - 1 && <View style={styles.itemDivider} />}
            </View>
          );
        })
      ) : (
        <Text style={styles.noItemsText}>No item details available</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  sectionCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    ...theme.shadow.sm,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    paddingBottom: 10,
  },
  sectionHeading: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 4,
  },
  itemImage: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
  },
  itemPlaceholderImage: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },
  itemMiddle: {
    flex: 1,
    gap: 2,
  },
  vegTagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  vegIndicator: {
    width: 12,
    height: 12,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 2,
  },
  vegDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  itemName: {
    fontSize: 13,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.primary,
  },
  itemQuantityPrice: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
  },
  itemTotalPrice: {
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  itemDivider: {
    height: 1,
    backgroundColor: "#F3F4F6",
    marginVertical: 6,
  },
  noItemsText: {
    fontSize: 13,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
  },
});
