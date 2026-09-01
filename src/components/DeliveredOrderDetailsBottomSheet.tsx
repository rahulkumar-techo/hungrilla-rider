import React, { forwardRef, useCallback, useImperativeHandle, useMemo, useRef } from "react";
import {
  Image,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";

import { theme } from "@/themes";
import { DeliveredOrder, DeliveryOrderItem } from "../api/rider-api.type";

/**
 * Interface for the Imperative Ref Handle.
 * Allows the parent screen to open or close this BottomSheet dynamically.
 */
export interface DeliveredOrderDetailsBottomSheetRef {
  present: (order: DeliveredOrder) => void;
  dismiss: () => void;
}

interface Props {
  /** Optional callback fired when the bottom sheet is closed */
  onDismiss?: () => void;
}

/**
 * Formats ISO timestamp string into a readable 12-hour time (e.g. "10:30 AM")
 */
const formatTime = (isoString?: string | null) => {
  if (!isoString) return "N/A";
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return isoString;
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

/**
 * Formats ISO timestamp string into a readable date (e.g. "25 May 2026")
 */
const formatDate = (isoString?: string | null) => {
  if (!isoString) return "N/A";
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return isoString;
  return d.toLocaleDateString([], {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

/**
 * BottomSheet component that displays comprehensive details of a delivered order.
 * Uses `@gorhom/bottom-sheet` for smooth native-driven animations and gesture handling.
 */
const DeliveredOrderDetailsBottomSheet = forwardRef<DeliveredOrderDetailsBottomSheetRef, Props>(
  function DeliveredOrderDetailsBottomSheet({ onDismiss }, ref) {
    // Internal ref to the BottomSheetModal instance
    const sheetRef = useRef<BottomSheetModal>(null);

    // Track the currently selected order to display in the sheet
    const [order, setOrder] = React.useState<DeliveredOrder | null>(null);

    // Snap points: expands to 85% of screen height for full details inspection
    const snapPoints = useMemo(() => ["85%"], []);

    // Present sheet with specific order data
    const present = useCallback((selectedOrder: DeliveredOrder) => {
      setOrder(selectedOrder);
      sheetRef.current?.present();
    }, []);

    // Dismiss sheet
    const dismiss = useCallback(() => {
      sheetRef.current?.dismiss();
      setOrder(null);
    }, []);

    // Expose `present` and `dismiss` methods to parent component via ref
    useImperativeHandle(ref, () => ({ present, dismiss }), [present, dismiss]);

    // Handle telephone call action for customer phone number
    const handleCallCustomer = useCallback((phone: string) => {
      if (!phone) return;
      Linking.openURL(`tel:${phone}`).catch((err) => {
        console.error("Failed to open phone dialer:", err);
      });
    }, []);

    // Dimmed background backdrop with tap-to-close behavior
    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop
          {...props}
          disappearsOnIndex={-1}
          appearsOnIndex={0}
          opacity={0.45}
          pressBehavior="close"
        />
      ),
      []
    );

    const isCOD = order?.paymentMethod?.toLowerCase() === "cod";
    const riderEarning = order?.riderFee ?? order?.deliveryCharge ?? 0;
    const deliveredAt =
      order?.deliveryVerificationVerifiedAt ||
      order?.updatedAt ||
      order?.createdAt;

    return (
      <BottomSheetModal
        ref={sheetRef}
        index={0}
        snapPoints={snapPoints}
        backdropComponent={renderBackdrop}
        onDismiss={onDismiss}
        backgroundStyle={styles.sheetBackground}
        handleIndicatorStyle={styles.dragIndicator}
        enablePanDownToClose
      >
        {order ? (
          <BottomSheetScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
          {/* ========================================================================= */}
          {/* 1. HEADER: Order ID, Status, and Close Button                              */}
          {/* ========================================================================= */}
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <Text style={styles.orderIdTitle}>Order #{order.id.slice(-8).toUpperCase()}</Text>
              <Text style={styles.orderDateSubtitle}>{formatDate(order.createdAt)} • {formatTime(order.createdAt)}</Text>
            </View>

            <TouchableOpacity style={styles.closeButton} onPress={dismiss} activeOpacity={0.7}>
              <Ionicons name="close" size={20} color={theme.colors.text.secondary} />
            </TouchableOpacity>
          </View>

          {/* ========================================================================= */}
          {/* 2. HERO BADGE CARD: Earning & Payment Status                              */}
          {/* ========================================================================= */}
          <View style={styles.earningHeroBox}>
            <View style={styles.earningHeroLeft}>
              <Text style={styles.earningHeroLabel}>Rider Earning for this Trip</Text>
              <Text style={styles.earningHeroAmount}>+₹{riderEarning}</Text>
            </View>
            <View style={styles.statusBadgeGroup}>
              {/* Delivery Status Badge */}
              <View style={styles.deliveredBadge}>
                <Ionicons name="checkmark-circle" size={14} color={theme.colors.success[600]} />
                <Text style={styles.deliveredBadgeText}>Delivered</Text>
              </View>

              {/* Payment Mode Badge (COD vs Online) */}
              <View style={[styles.payMethodBadge, isCOD ? styles.codBadgeBg : styles.onlineBadgeBg]}>
                <Text style={[styles.payMethodText, isCOD ? styles.codText : styles.onlineText]}>
                  {isCOD ? "COD" : "ONLINE PAID"}
                </Text>
              </View>
            </View>
          </View>

          {/* ========================================================================= */}
          {/* 3. CUSTOMER & DELIVERY INFORMATION                                        */}
          {/* ========================================================================= */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Ionicons name="person-circle-outline" size={20} color={theme.colors.primary[500]} />
              <Text style={styles.sectionHeading}>Customer Details</Text>
            </View>

            <View style={styles.customerRow}>
              <View style={styles.customerInfo}>
                <Text style={styles.customerName}>{order.customerName || "Customer"}</Text>
                <Text style={styles.customerPhone}>{order.customerPhone || "No phone provided"}</Text>
              </View>

              {order.customerPhone ? (
                <TouchableOpacity
                  style={styles.callButton}
                  onPress={() => handleCallCustomer(order.customerPhone)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="call" size={16} color="#FFFFFF" />
                  <Text style={styles.callButtonText}>Call</Text>
                </TouchableOpacity>
              ) : null}
            </View>

            {/* Delivery Address & Pincode */}
            <View style={styles.addressBox}>
              <Ionicons name="location-sharp" size={18} color="#EF4444" style={{ marginTop: 2 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.addressLabel}>Drop-off Address</Text>
                <Text style={styles.addressValue}>{order.deliveryAddress}</Text>
                {order.pinCode ? (
                  <Text style={styles.pinCodeText}>Pincode: {order.pinCode}</Text>
                ) : null}
              </View>
            </View>
          </View>

          {/* ========================================================================= */}
          {/* 4. ORDERED ITEMS LIST                                                     */}
          {/* ========================================================================= */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Ionicons name="fast-food-outline" size={20} color={theme.colors.primary[500]} />
              <Text style={styles.sectionHeading}>Items Ordered ({order.items?.length || 0})</Text>
            </View>

            {order.items && order.items.length > 0 ? (
              order.items.map((item: DeliveryOrderItem, idx: number) => {
                const itemTotal = item.price * item.quantity;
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
                              { borderColor: item.vegOrNonVeg === "Veg" ? "#16A34A" : "#DC2626" },
                            ]}
                          >
                            <View
                              style={[
                                styles.vegDot,
                                { backgroundColor: item.vegOrNonVeg === "Veg" ? "#16A34A" : "#DC2626" },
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

                    {idx < order.items.length - 1 && <View style={styles.itemDivider} />}
                  </View>
                );
              })
            ) : (
              <Text style={styles.noItemsText}>No item details available</Text>
            )}
          </View>

          {/* ========================================================================= */}
          {/* 5. FINANCIAL & BILLING BREAKDOWN                                          */}
          {/* ========================================================================= */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Ionicons name="receipt-outline" size={20} color={theme.colors.primary[500]} />
              <Text style={styles.sectionHeading}>Bill Breakdown</Text>
            </View>

            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Item Subtotal</Text>
              <Text style={styles.billValue}>₹{order.subtotal}</Text>
            </View>

            <View style={styles.billRow}>
              <Text style={styles.billLabel}>Delivery Charge</Text>
              <Text style={styles.billValue}>₹{order.deliveryCharge}</Text>
            </View>

            {order.discountAmount > 0 ? (
              <View style={styles.billRow}>
                <Text style={[styles.billLabel, { color: theme.colors.success[600] }]}>
                  Coupon Discount ({order.couponCode || "PROMO"})
                </Text>
                <Text style={[styles.billValue, { color: theme.colors.success[600] }]}>
                  -₹{order.discountAmount}
                </Text>
              </View>
            ) : null}

            <View style={styles.billDivider} />

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total Customer Bill</Text>
              <Text style={styles.totalValue}>₹{order.totalAmount}</Text>
            </View>
          </View>

          {/* ========================================================================= */}
          {/* 6. TRIP TIMESTAMPS & VERIFICATION DETAILS                                  */}
          {/* ========================================================================= */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Ionicons name="time-outline" size={20} color={theme.colors.primary[500]} />
              <Text style={styles.sectionHeading}>Delivery Audit & Timings</Text>
            </View>

            <View style={styles.auditRow}>
              <Text style={styles.auditLabel}>Delivered At</Text>
              <Text style={styles.auditValue}>
                {formatDate(deliveredAt)} at {formatTime(deliveredAt)}
              </Text>
            </View>

            {order.deliveryVerificationCode ? (
              <View style={styles.auditRow}>
                <Text style={styles.auditLabel}>Delivery Verification (OTP)</Text>
                <View style={styles.otpPill}>
                  <Text style={styles.otpText}>{order.deliveryVerificationCode}</Text>
                </View>
              </View>
            ) : null}

            {order.deliveryPartnerName ? (
              <View style={styles.auditRow}>
                <Text style={styles.auditLabel}>Delivered By</Text>
                <Text style={styles.auditValue}>{order.deliveryPartnerName}</Text>
              </View>
            ) : null}
          </View>
        </BottomSheetScrollView>
      ) : null}
    </BottomSheetModal>
  );
}
);

export default DeliveredOrderDetailsBottomSheet;

const styles = StyleSheet.create({
  sheetBackground: {
    backgroundColor: "#F9FAFB",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  dragIndicator: {
    backgroundColor: "#D1D5DB",
    width: 48,
    height: 5,
    borderRadius: 3,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 40,
    gap: 14,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  headerLeft: {
    flex: 1,
  },
  orderIdTitle: {
    fontSize: 18,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  orderDateSubtitle: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#E5E7EB",
    justifyContent: "center",
    alignItems: "center",
  },
  earningHeroBox: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    ...theme.shadow.sm,
  },
  earningHeroLeft: {
    gap: 2,
  },
  earningHeroLabel: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.secondary,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  earningHeroAmount: {
    fontSize: 26,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.success[600],
  },
  statusBadgeGroup: {
    alignItems: "flex-end",
    gap: 6,
  },
  deliveredBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: theme.colors.success[50],
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: theme.radius.full,
    borderWidth: 1,
    borderColor: theme.colors.success[100],
  },
  deliveredBadgeText: {
    fontSize: 11,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.success[600],
  },
  payMethodBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: theme.radius.full,
  },
  codBadgeBg: {
    backgroundColor: "#FEF3C7",
  },
  onlineBadgeBg: {
    backgroundColor: "#E0F2FE",
  },
  payMethodText: {
    fontSize: 10,
    fontFamily: theme.typography.family.bold,
  },
  codText: {
    color: "#D97706",
  },
  onlineText: {
    color: "#0284C7",
  },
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
  customerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  customerInfo: {
    flex: 1,
    gap: 2,
  },
  customerName: {
    fontSize: 15,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.primary,
  },
  customerPhone: {
    fontSize: 13,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
  },
  callButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: theme.radius.full,
  },
  callButtonText: {
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
  addressBox: {
    flexDirection: "row",
    gap: 10,
    backgroundColor: "#F9FAFB",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  addressLabel: {
    fontSize: 11,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.secondary,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  addressValue: {
    fontSize: 13,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.primary,
    lineHeight: 18,
  },
  pinCodeText: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    marginTop: 2,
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
  billRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  billLabel: {
    fontSize: 13,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
  },
  billValue: {
    fontSize: 13,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.primary,
  },
  billDivider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 4,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  totalValue: {
    fontSize: 16,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.primary[500],
  },
  auditRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  auditLabel: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
  },
  auditValue: {
    fontSize: 12,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.primary,
  },
  otpPill: {
    backgroundColor: "#EDE9FE",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  otpText: {
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
    color: "#6D28D9",
  },
});
