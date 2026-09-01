import React, { forwardRef, useCallback, useImperativeHandle, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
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
import { router } from "expo-router";

import { theme } from "@/themes";
import { DeliveredOrder, DeliveryOrderItem } from "../api/rider-api.type";
import RiderActionSlider from "./RiderActionSlider";
import {
  useUpdateActiveOrderLocation,
  useUpdateRiderOrderStatus,
} from "../hooks/userRider";

export interface ActiveOrderDetailsBottomSheetRef {
  present: (order: DeliveredOrder) => void;
  dismiss: () => void;
}

interface Props {
  onDismiss?: () => void;
  onOrderUpdated?: () => void;
}

/**
 * Format timestamp to 12-hour time (e.g. "10:30 AM")
 */
const formatTime = (isoString?: string | null) => {
  if (!isoString) return "";
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return isoString;
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};



/**
 * Modular Bottom Sheet displaying full active delivery details,
 * delivery progress timeline, navigation, items breakdown, and swipe-to-complete actions.
 */
const ActiveOrderDetailsBottomSheet = forwardRef<ActiveOrderDetailsBottomSheetRef, Props>(
  function ActiveOrderDetailsBottomSheet({ onDismiss, onOrderUpdated }, ref) {
    const sheetRef = useRef<BottomSheetModal>(null);
    const [order, setOrder] = useState<DeliveredOrder | null>(null);

    const updateLocationMutation = useUpdateActiveOrderLocation();
    const updateStatusMutation = useUpdateRiderOrderStatus();

    const snapPoints = useMemo(() => ["90%"], []);

    const present = useCallback((selectedOrder: DeliveredOrder) => {
      setOrder(selectedOrder);
      sheetRef.current?.present();
    }, []);

    const dismiss = useCallback(() => {
      sheetRef.current?.dismiss();
      setOrder(null);
    }, []);

    useImperativeHandle(ref, () => ({ present, dismiss }), [present, dismiss]);

    // Handle telephone call
    const handleCall = useCallback((phoneNumber: string) => {
      if (!phoneNumber) return;
      Linking.openURL(`tel:${phoneNumber}`).catch((err) =>
        console.log("Error opening dialer:", err)
      );
    }, []);

    // Handle GPS navigation + send location ping
    const handleNavigate = useCallback(() => {
      if (!order) return;
      const lat = order.customerLocation?.lat ?? 23.35533;
      const lng = order.customerLocation?.lng ?? 85.35984;

      updateLocationMutation.mutate({
        orderId: order.id,
        payload: {
          lat: order.partnerCurrentLocation?.lat ?? 23.44244,
          lng: order.partnerCurrentLocation?.lng ?? 85.426369,
          updatedAt: new Date().toISOString(),
        },
      });

      const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
      Linking.openURL(url).catch((err) => console.log("Error opening maps:", err));
    }, [order, updateLocationMutation]);

    // Derive step index from order status with resilient regex matching
    const currentStepIndex = useMemo(() => {
      if (!order?.orderStatus) return 2;
      const s = order.orderStatus;
      if (/accept(ed)?/i.test(s)) return 0;
      if (/prepar(ing|ed)?|ready|kitchen/i.test(s)) return 1;
      if (/picked[-_\s]?up|out[-_\s]?for[-_\s]?delivery|on[-_\s]?the[-_\s]?way|delivering|active/i.test(s)) return 2;
      if (/deliver(ed)?|complet(e|ed)|done/i.test(s)) return 3;
      return 2;
    }, [order?.orderStatus]);


    // Timeline steps definition
    const steps = useMemo(() => {
      if (!order) return [];
      return [
        { title: "Order Accepted", time: formatTime(order.createdAt) || "10:20 AM" },
        {
          title: "Reached Restaurant",
          time: formatTime(order.preparingStartedAt) || formatTime(order.estimatedReadyAt) || "10:25 AM",
        },
        { title: "Order Picked Up (Out for Delivery)", time: formatTime(order.updatedAt) || "10:30 AM" },
        { title: "Order Delivered to Customer", time: formatTime(order.deliveryVerificationVerifiedAt) || "" },
      ];
    }, [order]);

    // Handle Slider swipe completion: advances delivery state
    const handleNextStep = useCallback(() => {
      if (!order) return;

      if (currentStepIndex === 0) {
        updateStatusMutation.mutate(
          { orderId: order.id, status: "picked_up" },
          {
            onSuccess: () => {
              onOrderUpdated?.();
            },
          }
        );
      } else if (currentStepIndex <= 2) {
        updateStatusMutation.mutate(
          { orderId: order.id, status: "delivered" },
          {
            onSuccess: () => {
              dismiss();
              onOrderUpdated?.();
              router.push("/(tabs)/done");
            },
          }
        );
      } else {
        dismiss();
        router.push("/(tabs)/done");
      }
    }, [order, currentStepIndex, updateStatusMutation, dismiss, onOrderUpdated]);

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop
          {...props}
          appearsOnIndex={0}
          disappearsOnIndex={-1}
          pressBehavior="close"
          opacity={0.6}
        />
      ),
      []
    );

    const isCOD = order?.paymentMethod?.toLowerCase() === "cod";
    const riderEarning = order?.riderFee ?? order?.deliveryCharge ?? 80;

    return (
      <BottomSheetModal
        ref={sheetRef}
        snapPoints={snapPoints}
        backdropComponent={renderBackdrop}
        enablePanDownToClose
        onDismiss={() => {
          setOrder(null);
          onDismiss?.();
        }}
        backgroundStyle={styles.sheetBackground}
        handleIndicatorStyle={styles.sheetIndicator}
      >
        {order ? (
          <BottomSheetScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
          {/* ========================================================================= */}
          {/* 1. TOP HERO CARD                                                          */}
          {/* ========================================================================= */}
          <View style={styles.heroCard}>
            <View style={styles.heroLeft}>
              <Text style={styles.orderIdLabel}>ACTIVE ORDER</Text>
              <Text style={styles.orderIdText}>{order.id}</Text>

              <View style={styles.foodBadge}>
                <Text style={styles.foodBadgeText}>
                  {order.items?.length || 1} Item(s) • {order.items?.[0]?.category || "Food"}
                </Text>
              </View>

              <View style={styles.earningRow}>
                <Text style={styles.earningLabel}>Trip Earning </Text>
                <Text style={styles.earningAmount}>₹{riderEarning}</Text>
                <View style={[styles.paymentBadge, isCOD ? styles.codBadge : styles.onlineBadge]}>
                  <Text style={[styles.paymentBadgeText, isCOD ? styles.codBadgeText : styles.onlineBadgeText]}>
                    {isCOD ? "COD" : "ONLINE"}
                  </Text>
                </View>
              </View>
            </View>

            <TouchableOpacity style={styles.closeBtn} onPress={dismiss} activeOpacity={0.7}>
              <Ionicons name="close" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          {/* ========================================================================= */}
          {/* 2. PICKUP & DROP-OFF CONTACT CARD                                         */}
          {/* ========================================================================= */}
          <View style={styles.contactCard}>
            {/* Pickup Point */}
            <View style={styles.locationItem}>
              <View style={styles.locationLeft}>
                <View style={[styles.locationIconBox, { backgroundColor: "#ECFDF5" }]}>
                  <Ionicons name="storefront-outline" size={18} color="#059669" />
                </View>
                <View style={styles.locationTexts}>
                  <Text style={styles.locationSub}>Pickup from Restaurant</Text>
                  <Text style={styles.locationTitle}>
                    {order.items?.[0]?.restaurantId ? `Restaurant (${order.items[0].restaurantId})` : "The Restaurant"}
                  </Text>
                  <Text style={styles.locationAddress}>Kitchen Ready & Packed</Text>
                </View>
              </View>
            </View>

            <View style={styles.divider} />

            {/* Drop Point: Customer */}
            <View style={styles.locationItem}>
              <View style={styles.locationLeft}>
                <View style={[styles.locationIconBox, { backgroundColor: "#EFF6FF" }]}>
                  <Ionicons name="location-sharp" size={18} color="#2563EB" />
                </View>
                <View style={styles.locationTexts}>
                  <Text style={styles.locationSub}>Deliver to Customer</Text>
                  <Text style={styles.locationTitle}>{order.customerName}</Text>
                  <Text style={styles.locationAddress}>
                    {order.deliveryAddress} {order.pinCode ? `• ${order.pinCode}` : ""}
                  </Text>
                </View>
              </View>

              {order.customerPhone ? (
                <TouchableOpacity
                  style={styles.callButton}
                  onPress={() => handleCall(order.customerPhone)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="call" size={18} color="#FFFFFF" />
                </TouchableOpacity>
              ) : null}
            </View>

            {/* Navigation Action Button */}
            <TouchableOpacity
              style={styles.navigateBtn}
              onPress={handleNavigate}
              activeOpacity={0.85}
            >
              {updateLocationMutation.isPending ? (
                <ActivityIndicator size="small" color="#111827" />
              ) : (
                <>
                  <Ionicons name="navigate" size={18} color="#111827" />
                  <Text style={styles.navigateText}>Navigate to Customer</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* ========================================================================= */}
          {/* 3. ORDERED ITEMS SUMMARY CARD                                             */}
          {/* ========================================================================= */}
          <View style={styles.itemsCard}>
            <View style={styles.itemsHeader}>
              <Text style={styles.itemsHeaderTitle}>Order Items</Text>
              <Text style={styles.itemsTotalText}>
                Collect: <Text style={{ color: theme.colors.success[600] }}>₹{order.totalAmount}</Text>
              </Text>
            </View>

            {order.items?.map((item: DeliveryOrderItem, idx: number) => (
              <View key={item.id || idx}>
                <View style={styles.itemRow}>
                  <View
                    style={[
                      styles.vegDotBox,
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

                  <View style={styles.itemDetails}>
                    <Text style={styles.itemName}>
                      {item.name} <Text style={styles.itemQty}>× {item.quantity}</Text>
                    </Text>
                    {item.description ? (
                      <Text style={styles.itemDesc} numberOfLines={1}>
                        {item.description}
                      </Text>
                    ) : null}
                  </View>

                  <Text style={styles.itemPrice}>₹{item.price * item.quantity}</Text>
                </View>

                {idx < (order.items?.length ?? 1) - 1 && <View style={styles.subDivider} />}
              </View>
            ))}
          </View>

          {/* ========================================================================= */}
          {/* 4. DELIVERY PROGRESS TIMELINE                                             */}
          {/* ========================================================================= */}
          <View style={styles.timelineCard}>
            <Text style={styles.timelineTitle}>Delivery Progress</Text>

            <View style={styles.timelineList}>
              {steps.map((step, index) => {
                const isCompleted = index < currentStepIndex;
                const isCurrent = index === currentStepIndex;
                const isLast = index === steps.length - 1;

                return (
                  <View key={step.title} style={styles.stepItem}>
                    <View style={styles.stepIndicatorCol}>
                      <View
                        style={[
                          styles.timelineCircle,
                          isCompleted && styles.circleCompleted,
                          isCurrent && styles.circleCurrent,
                          !isCompleted && !isCurrent && styles.circlePending,
                        ]}
                      >
                        {isCompleted ? (
                          <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                        ) : isCurrent ? (
                          <View style={styles.innerDot} />
                        ) : null}
                      </View>

                      {!isLast && (
                        <View
                          style={[
                            styles.timelineLine,
                            isCompleted && styles.lineCompleted,
                          ]}
                        />
                      )}
                    </View>

                    <View style={styles.stepTextRow}>
                      <Text
                        style={[
                          styles.stepName,
                          isCurrent && styles.stepNameCurrent,
                          isCompleted && styles.stepNameCompleted,
                        ]}
                      >
                        {step.title}
                      </Text>
                      {step.time ? <Text style={styles.stepTime}>{step.time}</Text> : null}
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

          {/* ========================================================================= */}
          {/* 5. INTERACTIVE ACTION SLIDER                                              */}
          {/* ========================================================================= */}
          <View style={styles.sliderContainer}>
            <RiderActionSlider
              title={
                currentStepIndex === 0
                  ? "Slide to Pickup Order"
                  : currentStepIndex === 1
                  ? "Slide to Start Delivery"
                  : "Slide to Complete Delivery"
              }
              onComplete={handleNextStep}
              knobIcon="chevron-forward"
              backgroundColor="#10B981"
              disabled={updateStatusMutation.isPending}
            />
          </View>
        </BottomSheetScrollView>
      ) : null}
    </BottomSheetModal>
  );
}
);

export default ActiveOrderDetailsBottomSheet;

const styles = StyleSheet.create({
  sheetBackground: {
    backgroundColor: "#F9FAFB",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  sheetIndicator: {
    backgroundColor: "#D1D5DB",
    width: 48,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 40,
    gap: 16,
  },
  heroCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    backgroundColor: "#10B981",
    borderRadius: 20,
    padding: 18,
    ...theme.shadow.sm,
  },
  heroLeft: {
    flex: 1,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  orderIdLabel: {
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
    color: "#D1FAE5",
    letterSpacing: 0.6,
  },
  orderIdText: {
    fontSize: 16,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
    marginTop: 2,
  },
  foodBadge: {
    backgroundColor: "rgba(255, 255, 255, 0.22)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginTop: 8,
  },
  foodBadgeText: {
    fontSize: 11,
    fontFamily: theme.typography.family.medium,
    color: "#FFFFFF",
  },
  earningRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    gap: 6,
  },
  earningLabel: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: "#D1FAE5",
  },
  earningAmount: {
    fontSize: 18,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
  paymentBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  codBadge: {
    backgroundColor: "#FEF3C7",
  },
  onlineBadge: {
    backgroundColor: "#E0F2FE",
  },
  paymentBadgeText: {
    fontSize: 9,
    fontFamily: theme.typography.family.bold,
  },
  codBadgeText: {
    color: "#D97706",
  },
  onlineBadgeText: {
    color: "#0284C7",
  },
  contactCard: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    ...theme.shadow.sm,
  },
  locationItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  locationLeft: {
    flexDirection: "row",
    gap: 12,
    flex: 1,
  },
  locationIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  locationTexts: {
    flex: 1,
  },
  locationSub: {
    fontSize: 11,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.secondary,
    textTransform: "uppercase",
  },
  locationTitle: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
    marginTop: 1,
  },
  locationAddress: {
    fontSize: 12,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
    marginTop: 2,
    lineHeight: 16,
  },
  callButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primary[500],
    justifyContent: "center",
    alignItems: "center",
    ...theme.shadow.sm,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border.light,
    marginVertical: 12,
  },
  navigateBtn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    height: 46,
    borderRadius: 12,
    marginTop: 14,
  },
  navigateText: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },
  itemsCard: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    ...theme.shadow.sm,
    gap: 10,
  },
  itemsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
    paddingBottom: 8,
  },
  itemsHeaderTitle: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  itemsTotalText: {
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 4,
  },
  vegDotBox: {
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
  itemDetails: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    fontSize: 13,
    fontFamily: theme.typography.family.semiBold,
    color: theme.colors.text.primary,
  },
  itemQty: {
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.secondary,
  },
  itemDesc: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: theme.colors.text.tertiary,
  },
  itemPrice: {
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  subDivider: {
    height: 1,
    backgroundColor: theme.colors.border.light,
    marginVertical: 4,
  },
  timelineCard: {
    backgroundColor: theme.colors.surface.primary,
    borderRadius: theme.radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border.light,
    ...theme.shadow.sm,
  },
  timelineTitle: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
    marginBottom: 14,
  },
  timelineList: {
    gap: 0,
  },
  stepItem: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  stepIndicatorCol: {
    alignItems: "center",
    width: 24,
  },
  timelineCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  circleCompleted: {
    backgroundColor: "#10B981",
  },
  circleCurrent: {
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "#10B981",
  },
  innerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#10B981",
  },
  circlePending: {
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "#E5E7EB",
  },
  timelineLine: {
    width: 2,
    height: 30,
    backgroundColor: "#E5E7EB",
    marginVertical: 2,
  },
  lineCompleted: {
    backgroundColor: "#10B981",
  },
  stepTextRow: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginLeft: 12,
    paddingTop: 1,
  },
  stepName: {
    fontSize: 13,
    fontFamily: theme.typography.family.medium,
    color: "#9CA3AF",
  },
  stepNameCurrent: {
    fontFamily: theme.typography.family.bold,
    color: "#10B981",
  },
  stepNameCompleted: {
    fontFamily: theme.typography.family.medium,
    color: "#111827",
  },
  stepTime: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: "#6B7280",
  },
  sliderContainer: {
    marginTop: 6,
  },
});
