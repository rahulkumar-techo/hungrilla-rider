import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  BackHandler,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  Vibration,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import Ionicons from "@react-native-vector-icons/ionicons";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import Screen from "@/components/layout/Screen";
import { theme } from "@/themes";
import soundService from "@/services/sound.service";
import { DeliveredOrder } from "../api/rider-api.type";
import { driverApi } from "../api/driver.api";
import {
  useUpdateActiveOrderLocation,
  useUpdateRiderOrderStatus,
} from "../hooks/userRider";
import ActiveOrderDeliveryAction from "../components/activeOrder/ActiveOrderDeliveryAction";
import ActiveOrderHeroCard from "../components/activeOrder/ActiveOrderHeroCard";
import ActiveOrderItemsCard from "../components/activeOrder/ActiveOrderItemsCard";
import ActiveOrderLocationCard from "../components/activeOrder/ActiveOrderLocationCard";
import ActiveOrderTimelineCard, {
  TimelineStep,
} from "../components/activeOrder/ActiveOrderTimelineCard";
import { formatTime } from "../rider.utils";
import { useRiderSocket } from "../hooks/useRiderSocket";

/**
 * ActiveOrderDetailsScreen
 * 
 * Main screen for active delivery operations, enforcing a strict sequential workflow:
 * 
 * ┌─────────────────────────────────────────────────────────────────────────────┐
 * │ 1. STEP 1: Mark Out for Delivery (PATCH /orders/:id/status)                │
 * │    - Transition status from accepted/ready -> out_for_delivery              │
 * │                                                                             │
 * │ 2. STEP 2: Request / Resend Customer OTP (POST .../request)                │
 * │    - Rider requests OTP code; includes 30s cooldown to prevent 429 errors   │
 * │                                                                             │
 * │ 3. STEP 3: Verify Customer OTP (POST .../verify-only)                       │
 * │    - Customer provides 4-6 digit OTP; rider verifies correctness            │
 * │                                                                             │
 * │ 4. STEP 4: COD Payment & Delivery Handover (POST .../confirm)               │
 * │    - For COD orders: Cash collection is LOCKED until OTP is verified.       │
 * │    - Once verified & collected, rider completes the delivery.               │
 * └─────────────────────────────────────────────────────────────────────────────┘
 */
export default function ActiveOrderDetailsScreen() {
  const { top: safeTop, bottom: safeBottom } = useSafeAreaInsets();
  const bottomPadding = Math.max(safeBottom, 16) + 24;

  // Extract navigation parameters (orderId or full serialized orderData)
  const params = useLocalSearchParams<{
    orderId?: string;
    orderData?: string;
  }>();

  // Try parsing initial order payload from route params for zero-latency screen load
  const initialOrder: DeliveredOrder | null = useMemo(() => {
    if (params.orderData) {
      try {
        return JSON.parse(params.orderData) as DeliveredOrder;
      } catch (e) {
        console.warn("Failed to parse orderData param", e);
      }
    }
    return null;
  }, [params.orderData]);

  const orderId = params.orderId || initialOrder?.id || "";
  const queryClient = useQueryClient();

  // ---------------------------------------------------------------------------
  // 1. Optimistic Status & Toast Feedback State
  // ---------------------------------------------------------------------------
  // Optimistic status to immediately switch UI without waiting for network round-trips
  const [optimisticStatus, setOptimisticStatus] = useState<string | null>(null);

  // Toast feedback state with sound integration
  const [toastInfo, setToastInfo] = useState<{
    message: string;
    type: "notification" | "success" | "error";
  } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /**
   * Display a floating toast banner with corresponding sound feedback
   */
  const showToast = useCallback(
    (message: string, type: "notification" | "success" | "error" = "notification") => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
      setToastInfo({ message, type });

      if (type === "success") {
        soundService.playSuccess();
        Vibration.vibrate(200);
      } else if (type === "error") {
        soundService.playError();
        Vibration.vibrate(400);
      } else {
        soundService.playNotification();
        Vibration.vibrate(200);
      }

      toastTimerRef.current = setTimeout(() => {
        setToastInfo(null);
      }, 4000);
    },
    []
  );

  // Clean up timer on component unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // ---------------------------------------------------------------------------
  // 2. Server Data Query & Synchronization
  // ---------------------------------------------------------------------------
  const {
    data: queryData,
    isLoading: isQueryLoading,
  } = useQuery({
    queryKey: ["activeOrderDetails", orderId],
    queryFn: () => driverApi.getOrderDetails(orderId),
    enabled: !!orderId,
    initialData: initialOrder ? { order: initialOrder } : undefined,
    staleTime: 30 * 1000,
  });

  const order: DeliveredOrder | null = queryData?.order || initialOrder || null;

  // Effective payment status combining server query with payment method
  const effectivePaymentStatus =
    order?.paymentStatus ||
    (order?.paymentMethod?.toLowerCase() === "cod" ? "pending" : "paid");

  // Effective order combining server query with local optimistic state
  const effectiveOrder: DeliveredOrder | null = useMemo(() => {
    if (!order) return null;
    return {
      ...order,
      ...(optimisticStatus ? { orderStatus: optimisticStatus as any } : {}),
      paymentStatus: effectivePaymentStatus,
    };
  }, [order, optimisticStatus, effectivePaymentStatus]);

  // Mutations
  const updateLocationMutation = useUpdateActiveOrderLocation();
  const updateStatusMutation = useUpdateRiderOrderStatus();

  // ---------------------------------------------------------------------------
  // 3. User Actions & Event Handlers
  // ---------------------------------------------------------------------------

  // Callback on successful OTP verification & delivery completion
  const handleDeliverySuccess = useCallback(() => {
    router.replace("/(tabs)/done");
  }, []);

  const { emitLocation } = useRiderSocket({ activeOrderId: orderId });

  // Handle direct phone call to customer
  const handleCall = useCallback((phoneNumber: string) => {
    if (!phoneNumber) return;
    Linking.openURL(`tel:${phoneNumber}`).catch((err) =>
      console.log("Error opening dialer:", err)
    );
  }, []);

  // Handle GPS navigation in external maps app + send current location ping to server
  const handleNavigate = useCallback(() => {
    if (!effectiveOrder) return;
    const lat = effectiveOrder.customerLocation?.lat ?? 23.35533;
    const lng = effectiveOrder.customerLocation?.lng ?? 85.35984;
    const partnerLat = effectiveOrder.partnerCurrentLocation?.lat ?? 23.44244;
    const partnerLng = effectiveOrder.partnerCurrentLocation?.lng ?? 85.426369;

    // 1. Emit live location via Socket.IO (instant delivery:location event as per SOCKET.md)
    emitLocation(effectiveOrder.id, partnerLat, partnerLng);

    // 2. REST fallback
    updateLocationMutation.mutate({
      orderId: effectiveOrder.id,
      payload: {
        lat: partnerLat,
        lng: partnerLng,
        updatedAt: new Date().toISOString(),
      },
    });

    const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
    Linking.openURL(url).catch((err) => console.log("Error opening maps:", err));
  }, [effectiveOrder, emitLocation, updateLocationMutation]);

  // Status value to drive step index
  const effectiveStatus =
    optimisticStatus ||
    order?.orderStatus ||
    (order as any)?.status ||
    "";

  // Derive step index for timeline and action flow:
  // 0: Accepted / At Restaurant -> Next: Mark Out for Delivery
  // 1: Out for Delivery -> Next: Request OTP -> Verify OTP -> Confirm Delivery
  // 2: Delivered (Completed)
  const currentStepIndex = useMemo(() => {
    if (!effectiveStatus) return 0;
    const s = String(effectiveStatus).toLowerCase().trim().replace(/[\s-]+/g, "_");
    if (s === "delivered" || s === "completed" || s === "done") return 2;
    if (
      s === "out_for_delivery" ||
      s === "on_the_way" ||
      s === "picked_up" ||
      s === "delivering" ||
      s === "active"
    ) {
      return 1;
    }
    return 0;
  }, [effectiveStatus]);

  // Timeline steps definition with corresponding timestamps
  const steps: TimelineStep[] = useMemo(() => {
    if (!effectiveOrder) return [];
    return [
      {
        title: "Order Accepted & Prepared",
        time:
          formatTime(effectiveOrder.preparingStartedAt) ||
          formatTime(effectiveOrder.createdAt) ||
          "10:20 AM",
      },
      {
        title: "Out for Delivery (On the Way)",
        time:
          formatTime(effectiveOrder.updatedAt) ||
          (optimisticStatus ? formatTime(new Date().toISOString()) : ""),
      },
      {
        title: "Delivered to Customer",
        time: formatTime(effectiveOrder.deliveryVerificationVerifiedAt) || "",
      },
    ];
  }, [effectiveOrder, optimisticStatus]);

  /**
   * Mark order status as out_for_delivery and automatically initiate OTP dispatch
   */
  const handleMarkOutForDelivery = useCallback(async () => {
    if (!order || updateStatusMutation.isPending) return;

    // 1. Immediately switch UI state to "out_for_delivery" (Instant zero-lag UI transition)
    setOptimisticStatus("out_for_delivery");

    // 2. Synchronously update query cache
    queryClient.setQueryData(["activeOrderDetails", orderId], (old: any) => ({
      ...old,
      order: {
        ...(old?.order || order || {}),
        orderStatus: "out_for_delivery",
        status: "out_for_delivery",
        updatedAt: new Date().toISOString(),
      },
    }));

    // 3. Show immediate optimistic feedback toast to rider
    showToast("Order marked as Out for Delivery! OTP sent to customer.", "notification");

    try {
      // 4. Update order status to out_for_delivery (backend automatically creates and dispatches OTP)
      await updateStatusMutation.mutateAsync({
        orderId: order.id,
        status: "out_for_delivery",
      });
    } catch (err: any) {
      console.error("Error marking out for delivery:", err);
      // Rollback optimistic update on failure
      setOptimisticStatus(null);
      if (err?.response?.status === 429) {
        showToast("Too many requests. Please wait a moment before retrying.", "error");
      } else {
        const errorMsg =
          err?.response?.data?.message ||
          err?.message ||
          "Failed to update status. Please check your connection.";
        showToast(errorMsg, "error");
      }
    }
  }, [order, orderId, queryClient, updateStatusMutation, showToast]);

  // Dedicated back handler to always return directly to Active Orders tab
  const handleBack = useCallback(() => {
    router.replace("/(tabs)/active");
  }, []);

  // Intercept Android hardware back button
  useEffect(() => {
    const onBackPress = () => {
      handleBack();
      return true;
    };

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      onBackPress
    );

    return () => subscription.remove();
  }, [handleBack]);

  // ---------------------------------------------------------------------------
  // 4. Loading & Error Boundary Views
  // ---------------------------------------------------------------------------
  if (!effectiveOrder && isQueryLoading) {
    return (
      <Screen safeArea={["top"]}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={handleBack}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={22} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Order Details</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary[500]} />
          <Text style={styles.loadingText}>Loading order details...</Text>
        </View>
      </Screen>
    );
  }

  if (!effectiveOrder) {
    return (
      <Screen safeArea={["top"]}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={handleBack}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={22} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Order Details</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.centerContainer}>
          <Ionicons
            name="alert-circle-outline"
            size={48}
            color={theme.colors.text.tertiary}
          />
          <Text style={styles.errorTitle}>Order Not Found</Text>
          <TouchableOpacity style={styles.errorBtn} onPress={handleBack}>
            <Text style={styles.errorBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </Screen>
    );
  }

  const isCOD = effectiveOrder.paymentMethod?.toLowerCase() === "cod";
  const riderEarning = effectiveOrder.riderFee ?? effectiveOrder.deliveryCharge ?? 80;

  // ---------------------------------------------------------------------------
  // 5. Main Component Render Tree
  // ---------------------------------------------------------------------------
  return (
    <Screen safeArea={["top"]}>
      {/* Floating OTP Sent / Feedback Toast Banner */}
      {toastInfo && (
        <View style={[styles.toastWrapper, { top: Math.max(safeTop, 8) + 4 }]}>
          <View
            style={[
              styles.toastCard,
              toastInfo.type === "error" && styles.toastCardError,
              toastInfo.type === "success" && styles.toastCardSuccess,
            ]}
          >
            <View
              style={[
                styles.toastIconBox,
                toastInfo.type === "error" && styles.toastIconBoxError,
                toastInfo.type === "success" && styles.toastIconBoxSuccess,
              ]}
            >
              <Ionicons
                name={
                  toastInfo.type === "error"
                    ? "alert-circle"
                    : toastInfo.type === "success"
                    ? "checkmark-circle"
                    : "paper-plane"
                }
                size={18}
                color={
                  toastInfo.type === "error"
                    ? "#EF4444"
                    : toastInfo.type === "success"
                    ? "#10B981"
                    : "#3B82F6"
                }
              />
            </View>
            <View style={styles.toastContent}>
              <Text style={styles.toastTitle}>
                {toastInfo.type === "error"
                  ? "Action Failed"
                  : toastInfo.type === "success"
                  ? "Order Success"
                  : "Order Notification"}
              </Text>
              <Text style={styles.toastDesc} numberOfLines={2}>
                {toastInfo.message}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setToastInfo(null)}
              style={styles.toastCloseBtn}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="close" size={16} color="#9CA3AF" />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Screen Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={handleBack}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Delivery Details</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAwareScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.container,
          { paddingBottom: bottomPadding + 60 },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
        bottomOffset={100}
      >
        {/* 1. Top Hero Card: Order Summary & Earning */}
        <ActiveOrderHeroCard
          orderId={effectiveOrder.id}
          itemCount={effectiveOrder.items?.length || 1}
          category={effectiveOrder.items?.[0]?.category || "Food"}
          riderEarning={riderEarning}
          isCOD={isCOD}
        />

        {/* 2. Pickup (Restaurant) & Drop-Off (Customer) Routing Card */}
        <ActiveOrderLocationCard
          order={effectiveOrder}
          isNavigating={updateLocationMutation.isPending}
          onCallCustomer={handleCall}
          onNavigate={handleNavigate}
        />

        {/* 3. Ordered Items List Summary */}
        <ActiveOrderItemsCard
          items={effectiveOrder.items}
          totalAmount={effectiveOrder.totalAmount}
          paymentMethod={effectiveOrder.paymentMethod}
          paymentStatus={effectiveOrder.paymentStatus}
        />

        {/* 4. Delivery Progress Timeline Stepper */}
        <ActiveOrderTimelineCard
          steps={steps}
          currentStepIndex={currentStepIndex}
        />

        {/* 5. Delivery Action / Handover OTP Verification */}
        <ActiveOrderDeliveryAction
          order={effectiveOrder}
          currentStepIndex={currentStepIndex}
          isUpdatingStatus={updateStatusMutation.isPending}
          onMarkOutForDelivery={handleMarkOutForDelivery}
          onDeliverySuccess={handleDeliverySuccess}
          onShowToast={showToast}
        />
      </KeyboardAwareScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Header styles
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 2,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 17,
    fontFamily: theme.typography.family.bold,
    color: "#111827",
  },
  container: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 16,
  },

  // Centered state styles (loading / error)
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    fontFamily: theme.typography.family.medium,
    color: theme.colors.text.secondary,
  },
  errorTitle: {
    fontSize: 16,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
    marginTop: 12,
  },
  errorBtn: {
    marginTop: 16,
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  errorBtnText: {
    color: "#FFFFFF",
    fontFamily: theme.typography.family.bold,
  },

  // Floating Toast Notification Styles
  toastWrapper: {
    position: "absolute",
    left: 16,
    right: 16,
    zIndex: 999,
  },
  toastCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111827",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  toastCardSuccess: {
    borderLeftWidth: 4,
    borderLeftColor: "#10B981",
  },
  toastCardError: {
    borderLeftWidth: 4,
    borderLeftColor: "#EF4444",
  },
  toastIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(59, 130, 246, 0.16)",
    justifyContent: "center",
    alignItems: "center",
  },
  toastIconBoxSuccess: {
    backgroundColor: "rgba(16, 185, 129, 0.2)",
  },
  toastIconBoxError: {
    backgroundColor: "rgba(239, 68, 68, 0.2)",
  },
  toastContent: {
    flex: 1,
    gap: 1,
  },
  toastTitle: {
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
  toastDesc: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: "#D1D5DB",
    lineHeight: 15,
  },
  toastCloseBtn: {
    padding: 4,
  },
});
