import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { calculateDistanceKm } from "@/utils/map.utils";
import { RiderBroadcastPayload } from "@/utils/socketEvents";

interface BroadcastOrderCardProps {
  data: RiderBroadcastPayload | any;
  onAccept?: (orderId: string) => void;
  onDecline?: (orderId: string) => void;
  onExpire?: (orderId: string) => void;
  isHighlighted?: boolean;
}

/**
 * Isolated Countdown Badge in Header: only this subcomponent re-renders every 1s
 */
const HeaderCountdownBadge = memo(function HeaderCountdownBadge({
  expiresAt,
  orderId,
  onExpire,
  onDecline,
}: {
  expiresAt: number;
  orderId: string;
  onExpire?: (orderId: string) => void;
  onDecline?: (orderId: string) => void;
}) {
  const [secondsLeft, setSecondsLeft] = useState(() =>
    Math.max(0, Math.floor((expiresAt - Date.now()) / 1000))
  );

  useEffect(() => {
    const initialRemaining = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
    if (initialRemaining <= 0) {
      if (orderId) {
        if (onExpire) {
          onExpire(orderId);
        } else {
          onDecline?.(orderId);
        }
      }
      return;
    }

    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        clearInterval(interval);
        if (orderId) {
          if (onExpire) {
            onExpire(orderId);
          } else {
            onDecline?.(orderId);
          }
        }
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [expiresAt, onDecline, onExpire, orderId]);

  return (
    <View style={styles.timerRing}>
      <Text style={styles.timerText}>00:{String(secondsLeft).padStart(2, "0")}</Text>
    </View>
  );
});

/**
 * Isolated Countdown Text in Footer: only this subcomponent re-renders every 1s
 */
const ExpiryFooter = memo(function ExpiryFooter({ expiresAt }: { expiresAt: number }) {
  const [secondsLeft, setSecondsLeft] = useState(() =>
    Math.max(0, Math.floor((expiresAt - Date.now()) / 1000))
  );

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        clearInterval(interval);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  return (
    <View style={styles.footerRow}>
      <Ionicons name="information-circle-outline" size={13} color="#94A3B8" />
      <Text style={styles.footerText}>
        This order will expire in <Text style={styles.footerSeconds}>{secondsLeft} seconds</Text>
      </Text>
    </View>
  );
});

export default memo(function BroadcastOrderCard({
  data,
  onAccept,
  onDecline,
  onExpire,
  isHighlighted,
}: BroadcastOrderCardProps) {
  const order = data?.order || data;
  const orderId = String(order?.id || data?.orderId || data?.id || "");

  const expiresAt =
    data?.expiresAt ||
    (order?.broadcastExpiresAt
      ? typeof order.broadcastExpiresAt === "number"
        ? order.broadcastExpiresAt
        : new Date(order.broadcastExpiresAt).getTime()
      : 0) ||
    Date.now() + 30000;

  // Use API-provided static coordinates only (no subscription to frequent rider GPS ticks)
  const custLat = order?.customerLocation?.lat ?? order?.customerLocation?.latitude;
  const custLng = order?.customerLocation?.lng ?? order?.customerLocation?.longitude;

  const restLat = order?.restaurantLocation?.lat ?? order?.restaurantLocation?.latitude;
  const restLng = order?.restaurantLocation?.lng ?? order?.restaurantLocation?.longitude;

  // Distance from rider to restaurant is provided directly by API (offerDistanceKm or radiusKm)
  const pickupDistanceKm = Number(
    order?.offerDistanceKm ??
    order?.radiusKm ??
    data?.radiusKm ??
    data?.offerDistanceKm ??
    0
  );

  const dropDistanceKm = useMemo(() => {
    if (restLat !== undefined && restLng !== undefined && custLat !== undefined && custLng !== undefined) {
      const dist = calculateDistanceKm(restLat, restLng, custLat, custLng);
      return Number(dist.toFixed(1));
    }
    return 0;
  }, [restLat, restLng, custLat, custLng]);

  const totalDistanceKm = Number((pickupDistanceKm + dropDistanceKm).toFixed(1));

  // Dynamic ETA & Ready time from estimatedReadyAt if provided by API
  const readyInfo = useMemo(() => {
    if (!order?.estimatedReadyAt) return null;
    try {
      const readyDate = new Date(order.estimatedReadyAt);
      const now = Date.now();
      const msLeft = readyDate.getTime() - now;
      let diff = Math.round(msLeft / (1000 * 60));

      // If time difference from now is <= 0, calculate preparation window from start/created time
      if (diff <= 0 && (order.preparingStartedAt || order.createdAt)) {
        const startTime = new Date(order.preparingStartedAt || order.createdAt).getTime();
        const duration = Math.round((readyDate.getTime() - startTime) / (1000 * 60));
        if (duration > 0) {
          diff = duration;
        }
      }

      const safeDiff = Math.max(1, diff);
      const timeStr = readyDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      return { diff: safeDiff, timeStr };
    } catch {
      return null;
    }
  }, [order?.estimatedReadyAt, order?.preparingStartedAt, order?.createdAt]);

  const estTotalDeliveryMins = useMemo(() => {
    const travelTime = totalDistanceKm > 0 ? Math.round(totalDistanceKm * 2.5) : 5;
    const prepTime = readyInfo?.diff ?? 0;
    return Math.max(5, travelTime + prepTime);
  }, [totalDistanceKm, readyInfo?.diff]);

  // Real financial amounts from API
  const riderFee = Number(order?.riderFee ?? data?.riderFee ?? order?.deliveryCharge ?? data?.deliveryCharge ?? 0);
  const items: any[] = Array.isArray(order?.items)
    ? order.items
    : Array.isArray(data?.items)
    ? data.items
    : [];
  const calculatedItemsTotal = items.reduce(
    (acc: number, item: any) => acc + (Number(item.price || 0) * Number(item.quantity || 1)),
    0
  );
  const itemsSubtotal = Number(order?.subtotal ?? data?.subtotal ?? (calculatedItemsTotal > 0 ? calculatedItemsTotal : 0));
  const deliveryCharge = Number(order?.deliveryCharge ?? data?.deliveryCharge ?? 0);
  const totalAmount = Number(
    order?.totalAmount ??
    data?.totalAmount ??
    (itemsSubtotal > 0 || deliveryCharge > 0 ? itemsSubtotal + deliveryCharge : 0)
  );
  const estPerKm = totalDistanceKm > 0 ? (riderFee / totalDistanceKm).toFixed(2) : "0.00";

  // Real Restaurant data
  const restaurantName =
    order?.restaurantName ||
    data?.restaurantName ||
    (order?.restaurantId ? `Restaurant (${order.restaurantId})` : "Restaurant");
  const restaurantAddress = order?.restaurantAddress || data?.restaurantAddress || "";

  // Real Customer Address & Pin
  const deliveryAddress = order?.deliveryAddress || data?.deliveryAddress || "";
  const pinCode = order?.pinCode || data?.pinCode || "";

  // Payment method: COD vs Online Paid
  const method = String(
    order?.paymentMethod || data?.paymentMethod || order?.payment_mode || data?.payment_mode || ""
  ).toLowerCase().trim();
  const isCOD = method === "cod" || method === "cash";

  useEffect(() => {
    console.log(
      "📦 [BroadcastOrderCard MAPPED VALUES]:\n",
      JSON.stringify(
        {
          orderId,
          riderFee,
          pickupDistanceKm,
          dropDistanceKm,
          totalDistanceKm,
          estTotalDeliveryMins,
          estPerKm,
          restaurantName,
          restaurantAddress,
          deliveryAddress,
          pinCode,
          paymentMethod: method,
          isCOD,
          itemsSubtotal,
          deliveryCharge,
          totalAmount,
          readyInfo,
          expiresAt: new Date(expiresAt).toISOString(),
          rawOfferData: data,
        },
        null,
        2
      )
    );
  }, [
    orderId,
    riderFee,
    pickupDistanceKm,
    dropDistanceKm,
    totalDistanceKm,
    estTotalDeliveryMins,
    estPerKm,
    restaurantName,
    restaurantAddress,
    deliveryAddress,
    pinCode,
    method,
    isCOD,
    itemsSubtotal,
    deliveryCharge,
    totalAmount,
    readyInfo,
    expiresAt,
    data,
  ]);

  const handleAcceptPress = useCallback(() => {
    if (expiresAt > 0 && Date.now() >= expiresAt) {
      if (onExpire) {
        onExpire(orderId);
      } else {
        onDecline?.(orderId);
      }
      return;
    }
    onAccept?.(orderId);
  }, [expiresAt, onAccept, onDecline, onExpire, orderId]);

  const handleDeclinePress = useCallback(() => {
    onDecline?.(orderId);
  }, [onDecline, orderId]);

  return (
    <View style={[styles.cardContainer, isHighlighted && styles.highlightedCard]}>
      {/* 1. Header Banner with Gradient */}
      <LinearGradient
        colors={["#FF7A00", "#FF4500"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.gradientHeader}
      >
        <View style={styles.headerLeft}>
          <View style={styles.bellIconCircle}>
            <Ionicons name="notifications" size={18} color="#FF5500" />
          </View>
          <View>
            <Text style={styles.headerTitle}>New Order Available!</Text>
            <Text style={styles.headerSubtitle}>
              A new delivery order is waiting for you
            </Text>
          </View>
        </View>

        {/* Isolated Circular Countdown Badge */}
        <HeaderCountdownBadge
          expiresAt={expiresAt}
          orderId={orderId}
          onExpire={onExpire}
          onDecline={onDecline}
        />
      </LinearGradient>

      <View style={styles.bodyContent}>
        {/* 2. Key Metrics Bar */}
        <View style={styles.metricsRow}>
          {/* Estimated Earning Card */}
          <View style={[styles.metricCard, styles.earningMetricCard]}>
            <View style={styles.metricLabelRow}>
              <Ionicons name="wallet" size={13} color="#EA580C" />
              <Text style={styles.metricLabel}>Estimated Earning</Text>
            </View>
            <View style={styles.earningValueRow}>
              <Text style={styles.earningMainText}>₹{riderFee}</Text>
              <Ionicons name="information-circle-outline" size={13} color="#9A3412" />
            </View>
            <Text style={styles.earningSubText}>(Delivery fee)</Text>
          </View>

          {/* Distance */}
          <View style={styles.metricCard}>
            <Ionicons name="navigate-outline" size={16} color="#0F172A" />
            <Text style={styles.metricMainVal}>{totalDistanceKm > 0 ? `~${totalDistanceKm} km` : "0 km"}</Text>
            <Text style={styles.metricSubLabel}>Total distance</Text>
          </View>

          {/* Est Time */}
          <View style={styles.metricCard}>
            <Ionicons name="time-outline" size={16} color="#0F172A" />
            <Text style={styles.metricMainVal}>{estTotalDeliveryMins > 0 ? `~${estTotalDeliveryMins} min` : "0 min"}</Text>
            <Text style={styles.metricSubLabel}>Est. time</Text>
          </View>

          {/* Earning per km */}
          <View style={styles.metricCard}>
            <Text style={styles.rupeeSymbol}>₹</Text>
            <Text style={styles.metricMainVal}>₹{estPerKm}/km</Text>
            <Text style={styles.metricSubLabel}>Est. earning/km</Text>
          </View>
        </View>

        {/* 3. Pickup Section */}
        <View style={styles.pickupSection}>
          <View style={styles.pickupDetails}>
            <View style={styles.sectionTagRow}>
              <View style={styles.pickupIconBadge}>
                <Ionicons name="storefront" size={12} color="#EA580C" />
              </View>
              <Text style={styles.pickupTagText}>PICKUP FROM</Text>
            </View>

            <Text style={styles.restaurantNameText} numberOfLines={1}>
              {restaurantName}
            </Text>

            {restaurantAddress ? (
              <Text style={styles.addressLine} numberOfLines={2}>
                📍 {restaurantAddress}
              </Text>
            ) : null}

            {pickupDistanceKm > 0 ? (
              <Text style={styles.distanceAwayText}>
                ↗ {pickupDistanceKm} km away from you
              </Text>
            ) : null}
          </View>

          {/* Order Ready Chip (Only if estimatedReadyAt exists in API) */}
          {readyInfo ? (
            <View style={styles.readyChip}>
              <Ionicons name="time-outline" size={14} color="#EA580C" />
              <Text style={styles.readyLabel}>Order ready in</Text>
              <Text style={styles.readyTime}>~{readyInfo.diff} min</Text>
              <Text style={styles.readyTimeSmall}>({readyInfo.timeStr})</Text>
            </View>
          ) : null}
        </View>

        {/* 4. Deliver To Section */}
        <View style={styles.deliverSection}>
          <View style={styles.deliverLeft}>
            <View style={styles.sectionTagRow}>
              <View style={styles.deliverIconBadge}>
                <Ionicons name="home" size={12} color="#16A34A" />
              </View>
              <Text style={styles.deliverTagText}>DELIVER TO</Text>
            </View>

            {deliveryAddress ? (
              <Text style={styles.deliverAddressText} numberOfLines={2}>
                {deliveryAddress}
              </Text>
            ) : null}

            {pinCode ? (
              <Text style={styles.pinText}>
                📍 Pin: {pinCode}
              </Text>
            ) : null}

            {dropDistanceKm > 0 ? (
              <Text style={styles.distanceAwayText}>
                ↗ {dropDistanceKm} km from restaurant
              </Text>
            ) : null}
          </View>

          <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
        </View>

        {/* 5. Payment Card (Full Width) */}
        <View style={styles.paymentBox}>
          <View style={styles.paymentIconRow}>
            <View style={[styles.paymentIconCircle, { backgroundColor: isCOD ? "#FEF3C7" : "#ECFDF5" }]}>
              <Ionicons
                name={isCOD ? "cash" : "checkmark-circle"}
                size={22}
                color={isCOD ? "#D97706" : "#059669"}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.paymentTitle}>
                {isCOD ? "Cash on Delivery (COD)" : "Online Paid"}
              </Text>
              <Text style={styles.paymentSubtitle}>
                {isCOD ? "Collect cash from customer" : "Do not collect cash (Already Paid)"}
              </Text>
            </View>
            {totalAmount > 0 ? (
              <Text style={[styles.paymentAmountText, !isCOD && { color: "#059669" }]}>
                ₹{totalAmount}
              </Text>
            ) : null}
          </View>
        </View>

        {/* 6. Order Details Bar */}
        <View style={styles.orderDetailsBar}>
          <View style={styles.orderDetailItem}>
            <Ionicons name="document-text-outline" size={14} color="#64748B" />
            <View style={{ flex: 1 }}>
              <Text style={styles.orderDetailLabel}>Order ID</Text>
              <Text style={styles.orderDetailValue} numberOfLines={1}>
                {orderId || "—"}
              </Text>
            </View>
          </View>

          {itemsSubtotal > 0 ? (
            <>
              <View style={styles.detailDivider} />
              <View style={styles.orderDetailItem}>
                <Ionicons name="restaurant-outline" size={14} color="#64748B" />
                <View>
                  <Text style={styles.orderDetailLabel}>Items Subtotal</Text>
                  <Text style={styles.orderDetailValue}>₹{itemsSubtotal}</Text>
                </View>
              </View>
            </>
          ) : null}

          {deliveryCharge > 0 ? (
            <>
              <View style={styles.detailDivider} />
              <View style={styles.orderDetailItem}>
                <Ionicons name="bicycle-outline" size={14} color="#64748B" />
                <View>
                  <Text style={styles.orderDetailLabel}>Delivery Charge</Text>
                  <Text style={styles.orderDetailValue}>₹{deliveryCharge}</Text>
                </View>
              </View>
            </>
          ) : null}
        </View>

        {/* 7. Action Buttons */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.rejectButton}
            onPress={handleDeclinePress}
            activeOpacity={0.8}
          >
            <Ionicons name="close" size={18} color="#0F172A" />
            <Text style={styles.rejectButtonText}>Reject</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.acceptButton}
            onPress={handleAcceptPress}
            activeOpacity={0.85}
          >
            <Ionicons name="checkmark" size={18} color="#FFFFFF" />
            <Text style={styles.acceptButtonText}>Accept Order</Text>
          </TouchableOpacity>
        </View>

        {/* 8. Isolated Footer Expiration Info */}
        <ExpiryFooter expiresAt={expiresAt} />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    marginVertical: 10,
    marginHorizontal: 12,
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  highlightedCard: {
    borderColor: theme.colors.primary[500],
    borderWidth: 2,
  },
  gradientHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  bellIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
  headerSubtitle: {
    fontSize: 11,
    fontFamily: theme.typography.family.regular,
    color: "rgba(255, 255, 255, 0.9)",
  },
  timerRing: {
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    borderWidth: 2,
    borderColor: "#FFFFFF",
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  timerText: {
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
  bodyContent: {
    padding: 14,
    gap: 12,
  },
  metricsRow: {
    flexDirection: "row",
    gap: 6,
  },
  metricCard: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  earningMetricCard: {
    backgroundColor: "#FFF5ED",
    borderColor: "#FFE7D6",
    flex: 1.2,
  },
  metricLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  metricLabel: {
    fontSize: 8.5,
    fontFamily: theme.typography.family.bold,
    color: "#9A3412",
  },
  earningValueRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 1,
  },
  earningMainText: {
    fontSize: 17,
    fontFamily: theme.typography.family.bold,
    color: "#0F172A",
  },
  earningSubText: {
    fontSize: 8.5,
    fontFamily: theme.typography.family.regular,
    color: "#9A3412",
  },
  rupeeSymbol: {
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
    color: "#0F172A",
  },
  metricMainVal: {
    fontSize: 12,
    fontFamily: theme.typography.family.bold,
    color: "#0F172A",
    marginTop: 2,
  },
  metricSubLabel: {
    fontSize: 8,
    fontFamily: theme.typography.family.medium,
    color: "#64748B",
    textAlign: "center",
  },
  pickupSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#FAFAFA",
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  pickupDetails: {
    flex: 1,
    gap: 3,
  },
  sectionTagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  pickupIconBadge: {
    width: 20,
    height: 20,
    borderRadius: 6,
    backgroundColor: "#FFEDD5",
    justifyContent: "center",
    alignItems: "center",
  },
  pickupTagText: {
    fontSize: 9,
    fontFamily: theme.typography.family.bold,
    color: "#EA580C",
    letterSpacing: 0.3,
  },
  restaurantNameText: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: "#0F172A",
  },
  ratingCategoryRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  ratingText: {
    fontSize: 10,
    fontFamily: theme.typography.family.bold,
    color: "#0F172A",
  },
  categoryDivider: {
    fontSize: 10,
    color: "#94A3B8",
  },
  categoryText: {
    fontSize: 10,
    fontFamily: theme.typography.family.medium,
    color: "#64748B",
  },
  addressLine: {
    fontSize: 10.5,
    fontFamily: theme.typography.family.regular,
    color: "#64748B",
    lineHeight: 14,
  },
  distanceAwayText: {
    fontSize: 10,
    fontFamily: theme.typography.family.bold,
    color: "#16A34A",
  },
  readyChip: {
    backgroundColor: "#FFF7ED",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#FFEDD5",
    padding: 6,
    alignItems: "center",
    minWidth: 78,
  },
  readyLabel: {
    fontSize: 8,
    fontFamily: theme.typography.family.medium,
    color: "#9A3412",
  },
  readyTime: {
    fontSize: 11,
    fontFamily: theme.typography.family.bold,
    color: "#EA580C",
  },
  readyTimeSmall: {
    fontSize: 8,
    fontFamily: theme.typography.family.regular,
    color: "#9A3412",
  },
  deliverSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FAFAFA",
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  deliverLeft: {
    flex: 1,
    gap: 3,
  },
  deliverIconBadge: {
    width: 20,
    height: 20,
    borderRadius: 6,
    backgroundColor: "#DCFCE7",
    justifyContent: "center",
    alignItems: "center",
  },
  deliverTagText: {
    fontSize: 9,
    fontFamily: theme.typography.family.bold,
    color: "#16A34A",
    letterSpacing: 0.3,
  },
  deliverAddressText: {
    fontSize: 13,
    fontFamily: theme.typography.family.bold,
    color: "#0F172A",
  },
  pinText: {
    fontSize: 10.5,
    fontFamily: theme.typography.family.regular,
    color: "#64748B",
  },
  paymentBox: {
    backgroundColor: "#F8FAFC",
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  paymentIconRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  paymentIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  paymentTitle: {
    fontSize: 12.5,
    fontFamily: theme.typography.family.bold,
    color: "#0F172A",
  },
  paymentSubtitle: {
    fontSize: 10,
    fontFamily: theme.typography.family.regular,
    color: "#64748B",
    marginTop: 1,
  },
  paymentAmountText: {
    fontSize: 18,
    fontFamily: theme.typography.family.bold,
    color: "#EA580C",
    textAlign: "right",
  },
  orderDetailsBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  orderDetailItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  detailDivider: {
    width: 1,
    height: 20,
    backgroundColor: "#E2E8F0",
    marginHorizontal: 6,
  },
  orderDetailLabel: {
    fontSize: 8.5,
    fontFamily: theme.typography.family.regular,
    color: "#64748B",
  },
  orderDetailValue: {
    fontSize: 10,
    fontFamily: theme.typography.family.bold,
    color: "#0F172A",
  },
  actionsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 2,
  },
  rejectButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#F1F5F9",
    height: 48,
    borderRadius: 12,
  },
  rejectButtonText: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: "#0F172A",
  },
  acceptButton: {
    flex: 1.5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#FF5500",
    height: 48,
    borderRadius: 12,
    elevation: 3,
    shadowColor: "#FF5500",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  acceptButtonText: {
    fontSize: 14,
    fontFamily: theme.typography.family.bold,
    color: "#FFFFFF",
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingTop: 2,
  },
  footerText: {
    fontSize: 10,
    fontFamily: theme.typography.family.regular,
    color: "#94A3B8",
  },
  footerSeconds: {
    fontFamily: theme.typography.family.bold,
    color: "#EA580C",
  },
});