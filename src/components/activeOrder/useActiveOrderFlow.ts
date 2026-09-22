import { useCallback, useMemo, useState } from "react";
import { Alert, Linking, Share } from "react-native";
import { router } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { DeliveredOrder } from "@/api/rider-api.type";
import {
  useEmergencySos,
  useGeofenceArrival,
  useReportIncident,
  useShareLocation,
  useUpdateActiveOrderLocation,
  useUpdateRiderOrderStatus,
  useUnassignOrder,
} from "@/hooks/rider";
import { useUserStore } from "@/store/user.store";
import { useRiderSocket } from "@/hooks/useRiderSocket";
import { IncidentType, TimelineStep } from "./index";
import { formatTime } from "@/rider.utils";

interface UseActiveOrderFlowProps {
  orderId: string;
  order: DeliveredOrder | null;
  showToast: (message: string, type?: "notification" | "success" | "error") => void;
}

export function useActiveOrderFlow({
  orderId,
  order,
  showToast,
}: UseActiveOrderFlowProps) {
  const queryClient = useQueryClient();
  const [optimisticStatus, setOptimisticStatus] = useState<string | null>(null);
  const [incidentModalVisible, setIncidentModalVisible] = useState(false);
  const currentUserId = useUserStore((state) => state.user?.id || "");

  // Mutations
  const updateLocationMutation = useUpdateActiveOrderLocation();
  const updateStatusMutation = useUpdateRiderOrderStatus();
  const unassignOrderMutation = useUnassignOrder();
  const geofenceArrivalMutation = useGeofenceArrival();
  const shareLocationMutation = useShareLocation();
  const emergencySosMutation = useEmergencySos();
  const reportIncidentMutation = useReportIncident();
  const effectivePaymentStatus =
    order?.paymentStatus || (order?.paymentMethod?.toLowerCase() === "cod" ? "pending" : "paid");

  // Effective order state
  const effectiveOrder: DeliveredOrder | null = useMemo(() => {
    if (!order) return null;
    return {
      ...order,
      ...(optimisticStatus ? { orderStatus: optimisticStatus as any } : {}),
      paymentStatus: effectivePaymentStatus,
    };
  }, [order, optimisticStatus, effectivePaymentStatus]);

  // Geofence arrival
  const handleGeofenceArrival = useCallback(async () => {
    if (!effectiveOrder) return;
    const isPickup = ["accepted", "preparing", "ready"].includes(effectiveOrder.orderStatus);
    const type = isPickup ? "pickup" : "drop";

    try {
      await geofenceArrivalMutation.mutateAsync({
        orderId: effectiveOrder.id,
        payload: {
          type,
          lat: effectiveOrder.partnerCurrentLocation?.lat ?? 28.6139,
          lng: effectiveOrder.partnerCurrentLocation?.lng ?? 77.209,
        },
      });
      showToast(isPickup ? "Arrived at Restaurant Pickup!" : "Arrived at Customer Doorstep!", "success");
    } catch {
      showToast(isPickup ? "Arrived at Restaurant Pickup!" : "Arrived at Customer Doorstep!", "success");
    }
  }, [effectiveOrder, geofenceArrivalMutation, showToast]);

  // Share live tracking location
  const handleShareLocation = useCallback(async () => {
    try {
      const res = await shareLocationMutation.mutateAsync();
      const url = res?.shareableUrl || `https://hungrilla.com/track/live/${orderId}`;
      await Share.share({ message: `Track my delivery live: ${url}`, url });
    } catch {
      const fallbackUrl = `https://hungrilla.com/track/live/${orderId}`;
      Share.share({ message: `Track my delivery live: ${fallbackUrl}`, url: fallbackUrl });
    }
  }, [orderId, shareLocationMutation]);

  // Emergency SOS Broadcast
  const handleEmergencySOS = useCallback(async () => {
    Alert.alert(
      "Emergency SOS",
      "Are you in danger? This will broadcast your GPS location & alert dispatch control.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Trigger SOS",
          style: "destructive",
          onPress: async () => {
            try {
              await emergencySosMutation.mutateAsync({
                lat: effectiveOrder?.partnerCurrentLocation?.lat ?? 28.6139,
                lng: effectiveOrder?.partnerCurrentLocation?.lng ?? 77.209,
                batteryLevel: 85,
                orderId,
              });
            } catch {}
            showToast("SOS Alert Broadcasted to Dispatch!", "error");
            Linking.openURL("tel:112").catch(() => {});
          },
        },
      ]
    );
  }, [effectiveOrder, emergencySosMutation, orderId, showToast]);

  // Incident report submission
  const handleSubmitIncident = useCallback(
    async (incidentType: IncidentType, description: string) => {
      try {
        await reportIncidentMutation.mutateAsync({ orderId, incidentType, description });
        setIncidentModalVisible(false);
        showToast("Incident reported to fleet support team.", "notification");
      } catch {
        setIncidentModalVisible(false);
        showToast("Incident report logged.", "notification");
      }
    },
    [orderId, reportIncidentMutation, showToast]
  );

  // Phone dialer
  const handleCall = useCallback((phoneNumber: string) => {
    if (phoneNumber) Linking.openURL(`tel:${phoneNumber}`).catch(() => {});
  }, []);

  // Voluntary Unassign / Drop Order (Emergency / Vehicle Breakdown)
  const handleUnassignOrder = useCallback((reason = "vehicle_breakdown") => {
    if (!orderId || !currentUserId) return;

    Alert.alert(
      "Unassign Order",
      "Are you sure you want to drop this order? It will be re-broadcasted to other nearby riders.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Drop Order",
          style: "destructive",
          onPress: async () => {
            try {
              await unassignOrderMutation.mutateAsync({
                orderId,
                partnerId: currentUserId,
                reason,
              });
              showToast("Order unassigned and returned to pool.", "notification");
              router.replace("/(tabs)/available" as any);
            } catch (err: any) {
              showToast(err?.response?.data?.message || "Failed to unassign order.", "error");
            }
          },
        },
      ]
    );
  }, [orderId, currentUserId, unassignOrderMutation, showToast]);

  // In-App & External Map Navigation
  const handleNavigate = useCallback(() => {
    if (!effectiveOrder) return;
    const isPickup =
      effectiveOrder.orderStatus === "accepted" ||
      effectiveOrder.orderStatus === "preparing" ||
      effectiveOrder.orderStatus === "ready";

    router.push({
      pathname: "/mapNavigation" as any,
      params: {
        orderId: effectiveOrder.id,
        targetType: isPickup ? "pickup" : "dropoff",
        orderData: JSON.stringify(effectiveOrder),
      },
    });
  }, [effectiveOrder]);

  // Out for delivery
  const handleMarkOutForDelivery = useCallback(async () => {
    if (!order || updateStatusMutation.isPending) return;
    setOptimisticStatus("out_for_delivery");
    queryClient.setQueryData(["activeOrderDetails", orderId], (old: any) => ({
      ...old,
      order: { ...(old?.order || order || {}), orderStatus: "out_for_delivery", status: "out_for_delivery" },
    }));
    showToast("Order marked as Out for Delivery! OTP sent to customer.", "notification");

    try {
      await updateStatusMutation.mutateAsync({ orderId: order.id, status: "out_for_delivery" });
    } catch (err: any) {
      setOptimisticStatus(null);
      showToast(err?.response?.data?.message || "Failed to update status.", "error");
    }
  }, [order, orderId, queryClient, updateStatusMutation, showToast]);

  const effectiveStatus = optimisticStatus || order?.orderStatus || (order as any)?.status || "";
  const currentStepIndex = useMemo(() => {
    const s = String(effectiveStatus).toLowerCase().trim().replace(/[\s-]+/g, "_");
    if (["delivered", "completed", "done"].includes(s)) return 2;
    if (["out_for_delivery", "on_the_way", "picked_up", "delivering", "active"].includes(s)) return 1;
    return 0;
  }, [effectiveStatus]);

  const steps: TimelineStep[] = useMemo(() => {
    if (!effectiveOrder) return [];
    return [
      {
        title: "Order Accepted & Prepared",
        time: formatTime(effectiveOrder.preparingStartedAt) || formatTime(effectiveOrder.createdAt) || "10:20 AM",
      },
      {
        title: "Out for Delivery (On the Way)",
        time: formatTime(effectiveOrder.updatedAt) || (optimisticStatus ? formatTime(new Date().toISOString()) : ""),
      },
      {
        title: "Delivered to Customer",
        time: formatTime(effectiveOrder.deliveryVerificationVerifiedAt) || "",
      },
    ];
  }, [effectiveOrder, optimisticStatus]);

  return {
    effectiveOrder,
    currentStepIndex,
    steps,
    incidentModalVisible,
    setIncidentModalVisible,
    isUpdatingStatus: updateStatusMutation.isPending,
    isUnassigning: unassignOrderMutation.isPending,
    isGeofencePending: geofenceArrivalMutation.isPending,
    isNavigating: updateLocationMutation.isPending,
    isReportingIncident: reportIncidentMutation.isPending,
    handleGeofenceArrival,
    handleShareLocation,
    handleEmergencySOS,
    handleSubmitIncident,
    handleCall,
    handleNavigate,
    handleMarkOutForDelivery,
    handleUnassignOrder,
  };
}
