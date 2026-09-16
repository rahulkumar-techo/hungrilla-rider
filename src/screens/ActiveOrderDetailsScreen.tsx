import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  BackHandler,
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
import { useQuery } from "@tanstack/react-query";

import Screen from "@/components/layout/Screen";
import ScreenPlaceholder from "@/components/layout/ScreenPlaceholder";
import { useTransitionLock } from "@/hooks/native-performace/useTransitionLock";
import { theme } from "@/themes";
import soundService from "@/services/sound.service";
import { DeliveredOrder } from "@/api/rider-api.type";
import { driverApi } from "@/api/driver.api";
import {
  ActiveOrderDeliveryAction,
  ActiveOrderHeroCard,
  ActiveOrderItemsCard,
  ActiveOrderLocationCard,
  ActiveOrderTimelineCard,
  OrderDetailsHeader,
  OrderIncidentModal,
  OrderSafetyQuickBar,
  OrderToastBanner,
  ToastInfo,
  useActiveOrderFlow,
} from "@/components/activeOrder";

/**
 * ActiveOrderDetailsScreen
 *
 * The primary active delivery orchestration screen for riders.
 * Manages the full live delivery lifecycle:
 * - Restaurant Pickup & Out-for-Delivery status progression.
 * - Customer drop-off navigation & live location streaming.
 * - Safety controls: Geofence arrival logging, Emergency SOS broadcast, and Incident reports.
 * - Delivery Handover: Customer OTP verification & strict Cash-on-Delivery (COD) payment gating.
 */
export default function ActiveOrderDetailsScreen() {
  // ⚡ Hold heavy UI rendering during the 180ms native screen transition window
  const isTransitionComplete = useTransitionLock({ animationDuration: 180 });

  // Safe area insets for dynamic top/bottom padding
  const { top: safeTop, bottom: safeBottom } = useSafeAreaInsets();
  const bottomPadding = Math.max(safeBottom, 16) + 24;

  // ---------------------------------------------------------------------------
  // 1. Route Parameters & Initial State Hydration
  // ---------------------------------------------------------------------------
  const params = useLocalSearchParams<{ orderId?: string; orderData?: string }>();
  
  // Parse preloaded order payload from route params for instant optimistic rendering if available
  const initialOrder: DeliveredOrder | null = useMemo(() => {
    if (params.orderData) {
      try {
        return JSON.parse(params.orderData) as DeliveredOrder;
      } catch (e) {
        console.warn("[ActiveOrderDetailsScreen] Failed to parse orderData param", e);
      }
    }
    return null;
  }, [params.orderData]);

  const orderId = params.orderId || initialOrder?.id || "";

  // ---------------------------------------------------------------------------
  // 2. In-App Toast & Sound/Vibration Feedback
  // ---------------------------------------------------------------------------
  const [toastInfo, setToastInfo] = useState<ToastInfo | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /**
   * Displays an animated toast banner accompanied by audio chimes and haptic vibrations.
   */
  const showToast = useCallback(
    (message: string, type: "notification" | "success" | "error" = "notification") => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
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

      toastTimerRef.current = setTimeout(() => setToastInfo(null), 4000);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // ---------------------------------------------------------------------------
  // 3. React Query: Fetch Complete Active Order Details (GET /orders/:id)
  // ---------------------------------------------------------------------------
  const { data: queryData, isLoading: isQueryLoading } = useQuery({
    queryKey: ["activeOrderDetails", orderId],
    queryFn: () => driverApi.getOrderDetails(orderId),
    enabled: !!orderId && isTransitionComplete,
    initialData: initialOrder ? { order: initialOrder } : undefined,
    staleTime: 30 * 1000,
  });

  const order: DeliveredOrder | null = queryData?.order || initialOrder || null;

  // ---------------------------------------------------------------------------
  // 4. Custom Hook: Active Order Business Logic & Actions
  // ---------------------------------------------------------------------------
  const {
    effectiveOrder,
    currentStepIndex,
    steps,
    incidentModalVisible,
    setIncidentModalVisible,
    isUpdatingStatus,
    isGeofencePending,
    isNavigating,
    isReportingIncident,
    handleGeofenceArrival,
    handleShareLocation,
    handleEmergencySOS,
    handleSubmitIncident,
    handleCall,
    handleNavigate,
    handleMarkOutForDelivery,
  } = useActiveOrderFlow({ orderId, order, showToast });

  // ---------------------------------------------------------------------------
  // 5. Hardware Back Button & Navigation Handlers (Smooth Native Pop)
  // ---------------------------------------------------------------------------
  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)/active");
    }
  }, []);

  useEffect(() => {
    const onBackPress = () => {
      handleBack();
      return true;
    };
    const sub = BackHandler.addEventListener("hardwareBackPress", onBackPress);
    return () => sub.remove();
  }, [handleBack]);

  // ⚡ 6. Transition Lock Guard: Show instant placeholder during slide animation
  if (!isTransitionComplete) {
    return <ScreenPlaceholder />;
  }

  // ---------------------------------------------------------------------------
  // 7. Loading & Error Placeholder States
  // ---------------------------------------------------------------------------
  if (!effectiveOrder && isQueryLoading) {
    return (
      <Screen safeArea={["top"]}>
        <OrderDetailsHeader onBack={handleBack} />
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
        <OrderDetailsHeader onBack={handleBack} />
        <View style={styles.centerContainer}>
          <Ionicons name="alert-circle-outline" size={48} color={theme.colors.text.tertiary} />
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
  // 8. Main Screen Layout & Subcomponent Assembly
  // ---------------------------------------------------------------------------
  return (
    <Screen safeArea={["top"]}>
      {/* Animated In-App Notification Toast */}
      <OrderToastBanner toastInfo={toastInfo} safeTop={safeTop} onDismiss={() => setToastInfo(null)} />

      {/* Screen Header with Back Button and Order Summary */}
      <OrderDetailsHeader onBack={handleBack} />

      <KeyboardAwareScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.container, { paddingBottom: bottomPadding + 60 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
        bottomOffset={100}
      >
        {/* Hero Card: Order ID, Category, Payout & Payment Method */}
        <ActiveOrderHeroCard
          orderId={effectiveOrder.id}
          itemCount={effectiveOrder.items?.length || 1}
          category={effectiveOrder.items?.[0]?.category || "Food"}
          riderEarning={riderEarning}
          isCOD={isCOD}
        />

        {/* Location & Navigation Card: Pickup & Drop-off addresses */}
        <ActiveOrderLocationCard
          order={effectiveOrder}
          isNavigating={isNavigating}
          onCallCustomer={handleCall}
          onNavigate={handleNavigate}
        />

        {/* Safety Quick Bar: Geofence Arrival, Share Tracking, SOS & Incident Report */}
        <OrderSafetyQuickBar
          orderStatus={effectiveOrder.orderStatus}
          isGeofencePending={isGeofencePending}
          onArrived={handleGeofenceArrival}
          onShareLocation={handleShareLocation}
          onReportIssue={() => setIncidentModalVisible(true)}
          onEmergencySOS={handleEmergencySOS}
        />

        {/* Items & Billing Card: Ordered food list, veg/non-veg & price breakdown */}
        <ActiveOrderItemsCard
          items={effectiveOrder.items}
          totalAmount={effectiveOrder.totalAmount}
          paymentMethod={effectiveOrder.paymentMethod}
          paymentStatus={effectiveOrder.paymentStatus}
        />

        {/* Order Lifecycle Progress Timeline */}
        <ActiveOrderTimelineCard steps={steps} currentStepIndex={currentStepIndex} />

        {/* Delivery Handover Action: Mark Out for Delivery or OTP & COD Verification */}
        <ActiveOrderDeliveryAction
          order={effectiveOrder}
          currentStepIndex={currentStepIndex}
          isUpdatingStatus={isUpdatingStatus}
          onMarkOutForDelivery={handleMarkOutForDelivery}
          onDeliverySuccess={() => router.replace("/(tabs)/done")}
          onShowToast={showToast}
        />
      </KeyboardAwareScrollView>

      {/* Incident Reporting Bottom Sheet Modal */}
      <OrderIncidentModal
        visible={incidentModalVisible}
        onClose={() => setIncidentModalVisible(false)}
        onSubmit={handleSubmitIncident}
        isPending={isReportingIncident}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 14,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    fontFamily: theme.typography.family.medium,
  },
  errorTitle: {
    fontSize: 18,
    fontFamily: theme.typography.family.bold,
    color: theme.colors.text.primary,
  },
  errorBtn: {
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  errorBtnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
  },
});
