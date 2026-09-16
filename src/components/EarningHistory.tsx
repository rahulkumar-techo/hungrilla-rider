import React, { useState } from "react";
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    ViewStyle,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { useCashDeposits, useRiderEarnings, useRiderPayouts } from "../hooks/userRider";
import { RiderEarningsData } from "../api/rider-api.type";

// ---- Reusable Card ----
interface CardProps {
    children: React.ReactNode;
    style?: ViewStyle | ViewStyle[];
    padded?: boolean;
}

const Card = ({ children, style, padded = true }: CardProps) => {
    return (
        <View style={[styles.card, padded && styles.padded, style]}>
            {children}
        </View>
    );
};

// ---- Helpers ----
const formatOrderId = (orderId: string) => {
    if (!orderId) return "#N/A";
    const parts = orderId.split("-");
    const suffix = parts[parts.length - 1];
    const middle = parts[parts.length - 2] ?? "";
    return `#${middle.slice(-4)}-${suffix}`;
};

const formatDate = (isoDate: string) => {
    if (!isoDate) return "";
    const d = new Date(isoDate);
    if (isNaN(d.getTime())) return isoDate;
    return `${d.getDate().toString().padStart(2, "0")}/${(d.getMonth() + 1)
        .toString()
        .padStart(2, "0")}/${d.getFullYear()} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
};

interface EarningHistoryProps {
    style?: ViewStyle | ViewStyle[];
}

type TabType = "trips" | "breakdown" | "payouts" | "deposits";

// ---- Main Component ----
const EarningHistory = ({ style }: EarningHistoryProps) => {
    const [activeTab, setActiveTab] = useState<TabType>("trips");

    const { data: rawEarnings, isLoading: isEarningsLoading } = useRiderEarnings();
    const { data: payoutsData, isLoading: isPayoutsLoading } = useRiderPayouts();
    const { data: depositsData, isLoading: isDepositsLoading } = useCashDeposits();

    // Extract normalized earnings data
    const earnings: RiderEarningsData | undefined =
        rawEarnings?.earnings || rawEarnings?.data || (rawEarnings?.totalEarnings !== undefined ? (rawEarnings as any) : undefined);

    const recentEarnings = Array.isArray(earnings?.recentEarnings) && earnings.recentEarnings.length > 0
        ? earnings.recentEarnings
        : Array.isArray(earnings?.trips)
        ? earnings.trips
        : [];

    const filterTrips = [...recentEarnings]
        .sort(
            (a, b) =>
                new Date(b?.createdAt ?? 0).getTime() -
                new Date(a?.createdAt ?? 0).getTime()
        )
        .slice(0, 10);

    const breakdown = earnings?.breakdown;
    const payouts = Array.isArray(payoutsData?.payouts) ? payoutsData.payouts : [];
    const deposits = Array.isArray(depositsData?.deposits) ? depositsData.deposits : [];

    const netEarnings = earnings?.netEarnings ?? earnings?.totalEarnings ?? 0;
    const todayEarnings = earnings?.todayEarnings ?? 0;
    const cashInHand = earnings?.cashInHand ?? earnings?.codBalance ?? 0;
    const maxCodLimit = earnings?.maxCodLimit ?? earnings?.codDepositCap ?? 3000;

    return (
        <Card style={style}>
            {/* Header & Sub-Tabs */}
            <View style={styles.tabHeaderRow}>
                {[
                    { id: "trips", label: "Trips", icon: "receipt-outline" },
                    { id: "breakdown", label: "Breakdown", icon: "pie-chart-outline" },
                    { id: "payouts", label: "Payouts", icon: "card-outline" },
                    { id: "deposits", label: "COD Cash", icon: "wallet-outline" },
                ].map((tab) => (
                    <TouchableOpacity
                        key={tab.id}
                        style={[
                            styles.tabBtn,
                            activeTab === tab.id && styles.tabBtnActive,
                        ]}
                        onPress={() => setActiveTab(tab.id as TabType)}
                        activeOpacity={0.8}
                    >
                        <Ionicons
                            name={tab.icon as any}
                            size={13}
                            color={activeTab === tab.id ? "#FFFFFF" : "#6B7280"}
                        />
                        <Text
                            style={[
                                styles.tabBtnText,
                                activeTab === tab.id && styles.tabBtnTextActive,
                            ]}
                        >
                            {tab.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* TAB 1: RECENT TRIPS */}
            {activeTab === "trips" && (
                <View>
                    <View style={styles.headerRow}>
                        <View style={styles.headerLeft}>
                            <Text style={styles.headerTitle}>Recent Trip Earnings</Text>
                        </View>
                        <View style={styles.badgeRow}>
                            <View style={styles.todayBadge}>
                                <Text style={styles.todayBadgeText}>Today: ₹{todayEarnings}</Text>
                            </View>
                            <View style={styles.unpaidBadge}>
                                <Text style={styles.unpaidText}>Net ₹{netEarnings}</Text>
                            </View>
                        </View>
                    </View>

                    {isEarningsLoading ? (
                        <ActivityIndicator size="small" color={theme.colors.primary[500]} style={{ marginVertical: 20 }} />
                    ) : filterTrips.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <Ionicons name="receipt-outline" size={26} color={theme.colors.text.disabled} />
                            <Text style={styles.emptyTitle}>No trip earnings recorded</Text>
                            <Text style={styles.emptySubtitle}>Completed orders will show payouts and bonuses here.</Text>
                        </View>
                    ) : (
                        filterTrips.map((trip, index) => {
                            const isSettled = trip.status === "settled";
                            return (
                                <View key={trip.id || `trip-${index}`}>
                                    <View style={styles.tripRow}>
                                        <View style={styles.tripLeft}>
                                            <View
                                                style={[
                                                    styles.tripIconBox,
                                                    isSettled ? styles.settledIconBox : styles.pendingIconBox,
                                                ]}
                                            >
                                                <Ionicons
                                                    name={isSettled ? "checkmark-circle" : "time-outline"}
                                                    size={16}
                                                    color={isSettled ? theme.colors.success[600] : theme.colors.warning[500]}
                                                />
                                            </View>
                                            <View style={styles.tripInfoCol}>
                                                <Text style={styles.orderId}>{formatOrderId(trip.orderId)}</Text>
                                                <Text style={styles.tripMeta} numberOfLines={1}>
                                                    <Text
                                                        style={[
                                                            styles.statusTag,
                                                            isSettled ? styles.statusSettled : styles.statusPending,
                                                        ]}
                                                    >
                                                        {(trip.status || "pending").toUpperCase()}
                                                    </Text>
                                                    {"  •  "}
                                                    {formatDate(trip.createdAt)}
                                                </Text>
                                            </View>
                                        </View>
                                        <Text style={styles.amount}>+₹{trip.amount ?? 0}</Text>
                                    </View>
                                    {index < filterTrips.length - 1 && <View style={styles.divider} />}
                                </View>
                            );
                        })
                    )}
                </View>
            )}

            {/* TAB 2: EARNINGS BREAKDOWN */}
            {activeTab === "breakdown" && (
                <View>
                    <View style={styles.headerRow}>
                        <Text style={styles.headerTitle}>Earnings Breakdown</Text>
                        <View style={styles.netPill}>
                            <Text style={styles.netPillText}>Total: ₹{netEarnings}</Text>
                        </View>
                    </View>

                    {/* Summary Metric Chips */}
                    <View style={styles.metricsSummaryRow}>
                        <View style={styles.metricSummaryCard}>
                            <Text style={styles.metricSummaryLabel}>Total Trips</Text>
                            <Text style={styles.metricSummaryVal}>{earnings?.totalTrips ?? 0}</Text>
                        </View>
                        <View style={styles.metricSummaryCard}>
                            <Text style={styles.metricSummaryLabel}>Trips Today</Text>
                            <Text style={styles.metricSummaryVal}>{earnings?.totalTripsToday ?? 0}</Text>
                        </View>
                        <View style={styles.metricSummaryCard}>
                            <Text style={styles.metricSummaryLabel}>Hours Online</Text>
                            <Text style={styles.metricSummaryVal}>{earnings?.totalHoursOnline ?? 0}h</Text>
                        </View>
                    </View>

                    {/* Breakdown List */}
                    <View style={styles.breakdownCard}>
                        <View style={styles.breakdownRow}>
                            <View style={styles.breakdownLabelRow}>
                                <Ionicons name="bicycle-outline" size={16} color="#4B5563" />
                                <Text style={styles.breakdownLabel}>Base Delivery Pay</Text>
                            </View>
                            <Text style={styles.breakdownValue}>₹{breakdown?.basePay ?? 0}</Text>
                        </View>
                        <View style={styles.divider} />

                        <View style={styles.breakdownRow}>
                            <View style={styles.breakdownLabelRow}>
                                <Ionicons name="navigate-outline" size={16} color="#4B5563" />
                                <Text style={styles.breakdownLabel}>Distance Incentive</Text>
                            </View>
                            <Text style={styles.breakdownValue}>₹{breakdown?.distanceIncentive ?? 0}</Text>
                        </View>
                        <View style={styles.divider} />

                        <View style={styles.breakdownRow}>
                            <View style={styles.breakdownLabelRow}>
                                <Ionicons name="heart-outline" size={16} color="#EC4899" />
                                <Text style={styles.breakdownLabel}>Customer Tips</Text>
                            </View>
                            <Text style={styles.breakdownValue}>₹{breakdown?.customerTips ?? 0}</Text>
                        </View>
                        <View style={styles.divider} />

                        <View style={styles.breakdownRow}>
                            <View style={styles.breakdownLabelRow}>
                                <Ionicons name="sparkles-outline" size={16} color="#F59E0B" />
                                <Text style={styles.breakdownLabel}>Milestone Bonuses</Text>
                            </View>
                            <Text style={[styles.breakdownValue, { color: "#059669" }]}>+₹{breakdown?.bonuses ?? 0}</Text>
                        </View>
                        <View style={styles.divider} />

                        <View style={styles.breakdownRow}>
                            <View style={styles.breakdownLabelRow}>
                                <Ionicons name="alert-circle-outline" size={16} color="#EF4444" />
                                <Text style={styles.breakdownLabel}>Penalties / Deductions</Text>
                            </View>
                            <Text style={[styles.breakdownValue, { color: "#EF4444" }]}>-₹{breakdown?.penalties ?? earnings?.totalPenalties ?? 0}</Text>
                        </View>
                    </View>
                </View>
            )}

            {/* TAB 3: BANK SETTLEMENTS (PAYOUTS) */}
            {activeTab === "payouts" && (
                <View>
                    <View style={styles.headerRow}>
                        <Text style={styles.headerTitle}>Bank Settlements</Text>
                        <Text style={styles.subtext}>Transferred via Direct Bank / UPI</Text>
                    </View>

                    {isPayoutsLoading ? (
                        <ActivityIndicator size="small" color={theme.colors.primary[500]} style={{ marginVertical: 20 }} />
                    ) : payouts.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <Ionicons name="card-outline" size={24} color={theme.colors.text.disabled} />
                            <Text style={styles.emptyTitle}>No bank settlements yet</Text>
                            <Text style={styles.emptySubtitle}>Weekly earnings are settled directly to your registered bank account.</Text>
                        </View>
                    ) : (
                        payouts.map((payout, index) => (
                            <View key={payout.id || `payout-${index}`}>
                                <View style={styles.tripRow}>
                                    <View style={styles.tripLeft}>
                                        <View style={[styles.tripIconBox, styles.settledIconBox]}>
                                            <Ionicons name="wallet-outline" size={16} color={theme.colors.success[600]} />
                                        </View>
                                        <View style={styles.tripInfoCol}>
                                            <Text style={styles.orderId}>
                                                {payout.bankAccount || "Registered Bank Account"}
                                            </Text>
                                            <Text style={styles.tripMeta}>
                                                UTR: {payout.utr || "Processing"} • {formatDate(payout.payoutDate)}
                                            </Text>
                                        </View>
                                    </View>
                                    <Text style={[styles.amount, { color: "#059669" }]}>₹{payout.amount}</Text>
                                </View>
                                {index < payouts.length - 1 && <View style={styles.divider} />}
                            </View>
                        ))
                    )}
                </View>
            )}

            {/* TAB 4: COD CASH HANDOVER */}
            {activeTab === "deposits" && (
                <View>
                    <View style={styles.headerRow}>
                        <View>
                            <Text style={styles.headerTitle}>COD Cash in Bag</Text>
                            <Text style={styles.subtext}>Limit: ₹{maxCodLimit}</Text>
                        </View>
                        <View style={[styles.cashInHandBadge, cashInHand > maxCodLimit && styles.cashInHandAlert]}>
                            <Text style={[styles.cashInHandText, cashInHand > maxCodLimit && styles.cashInHandTextAlert]}>
                                ₹{cashInHand} in Hand
                            </Text>
                        </View>
                    </View>

                    {isDepositsLoading ? (
                        <ActivityIndicator size="small" color={theme.colors.primary[500]} style={{ marginVertical: 20 }} />
                    ) : deposits.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <Ionicons name="cash-outline" size={24} color={theme.colors.text.disabled} />
                            <Text style={styles.emptyTitle}>No cash deposits recorded</Text>
                            <Text style={styles.emptySubtitle}>Deposit COD cash from the Home tab to keep your limit open.</Text>
                        </View>
                    ) : (
                        deposits.map((dep, index) => (
                            <View key={dep.id || `dep-${index}`}>
                                <View style={styles.tripRow}>
                                    <View style={styles.tripLeft}>
                                        <View style={[styles.tripIconBox, styles.pendingIconBox]}>
                                            <Ionicons name="arrow-up-circle-outline" size={16} color="#D97706" />
                                        </View>
                                        <View style={styles.tripInfoCol}>
                                            <Text style={styles.orderId}>
                                                {dep.paymentMethod?.toUpperCase() || "UPI"} Deposit
                                            </Text>
                                            <Text style={styles.tripMeta}>
                                                {dep.status?.toUpperCase() || "VERIFIED"} • {formatDate(dep.createdAt)}
                                            </Text>
                                        </View>
                                    </View>
                                    <Text style={[styles.amount, { color: "#D97706" }]}>₹{dep.amount}</Text>
                                </View>
                                {index < deposits.length - 1 && <View style={styles.divider} />}
                            </View>
                        ))
                    )}
                </View>
            )}
        </Card>
    );
};

export default EarningHistory;

const styles = StyleSheet.create({
    card: {
        backgroundColor: theme.colors.surface.primary,
        borderWidth: 1,
        borderColor: theme.colors.border.light,
    },
    padded: {
        padding: theme.spacing[4],
    },
    emptyTitle: {
        fontSize: 14,
        fontFamily: theme.typography.family.semiBold,
        color: theme.colors.text.primary,
    },
    emptySubtitle: {
        fontSize: 12,
        fontFamily: theme.typography.family.regular,
        color: theme.colors.text.secondary,
        textAlign: "center",
        paddingHorizontal: 16,
    },
    headerRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 14,
    },
    headerLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    headerTitle: {
        fontSize: 15,
        fontFamily: theme.typography.family.bold,
        color: theme.colors.text.primary,
    },
    badgeRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    todayBadge: {
        backgroundColor: "#ECFDF5",
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#A7F3D0",
    },
    todayBadgeText: {
        fontSize: 11,
        fontFamily: theme.typography.family.bold,
        color: "#059669",
    },
    unpaidBadge: {
        backgroundColor: theme.colors.warning[50],
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: theme.colors.warning[100],
    },
    unpaidText: {
        fontSize: 11,
        fontFamily: theme.typography.family.bold,
        color: theme.colors.warning[500],
    },
    netPill: {
        backgroundColor: "#ECFDF5",
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 12,
    },
    netPillText: {
        fontSize: 12,
        fontFamily: theme.typography.family.bold,
        color: "#059669",
    },
    cashInHandBadge: {
        backgroundColor: "#FEF3C7",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    cashInHandAlert: {
        backgroundColor: "#FEE2E2",
    },
    cashInHandText: {
        fontSize: 12,
        fontFamily: theme.typography.family.bold,
        color: "#B45309",
    },
    cashInHandTextAlert: {
        color: "#DC2626",
    },
    tripRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 10,
    },
    tripLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        flex: 1,
    },
    tripInfoCol: {
        flex: 1,
    },
    tripIconBox: {
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: "center",
        alignItems: "center",
    },
    settledIconBox: {
        backgroundColor: theme.colors.success[50],
    },
    pendingIconBox: {
        backgroundColor: theme.colors.warning[50],
    },
    orderId: {
        fontSize: 14,
        fontFamily: theme.typography.family.semiBold,
        color: theme.colors.text.primary,
    },
    tripMeta: {
        fontSize: 11,
        fontFamily: theme.typography.family.regular,
        color: theme.colors.text.tertiary,
        marginTop: 2,
    },
    statusTag: {
        fontFamily: theme.typography.family.medium,
        fontSize: 10,
    },
    statusSettled: {
        color: theme.colors.success[600],
    },
    statusPending: {
        color: theme.colors.warning[500],
    },
    amount: {
        fontSize: 15,
        fontFamily: theme.typography.family.bold,
        color: theme.colors.text.primary,
        marginLeft: 8,
    },
    divider: {
        height: 1,
        backgroundColor: theme.colors.border.light,
    },
    tabHeaderRow: {
        flexDirection: "row",
        gap: 4,
        marginBottom: 14,
        backgroundColor: "#F4F4F5",
        padding: 4,
        borderRadius: 12,
    },
    tabBtn: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 3,
        paddingVertical: 7,
        borderRadius: 8,
    },
    tabBtnActive: {
        backgroundColor: theme.colors.primary[500],
    },
    tabBtnText: {
        fontSize: 10,
        fontFamily: theme.typography.family.medium,
        color: "#6B7280",
    },
    tabBtnTextActive: {
        color: "#FFFFFF",
        fontFamily: theme.typography.family.bold,
    },
    subtext: {
        fontSize: 11,
        fontFamily: theme.typography.family.regular,
        color: "#9CA3AF",
    },
    emptyContainer: {
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 24,
        gap: 6,
    },
    metricsSummaryRow: {
        flexDirection: "row",
        gap: 8,
        marginBottom: 14,
    },
    metricSummaryCard: {
        flex: 1,
        backgroundColor: "#F9FAFB",
        borderRadius: 10,
        padding: 10,
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },
    metricSummaryLabel: {
        fontSize: 10,
        fontFamily: theme.typography.family.medium,
        color: "#6B7280",
    },
    metricSummaryVal: {
        fontSize: 16,
        fontFamily: theme.typography.family.bold,
        color: "#111827",
        marginTop: 2,
    },
    breakdownCard: {
        backgroundColor: "#F9FAFB",
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },
    breakdownRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 8,
    },
    breakdownLabelRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    breakdownLabel: {
        fontSize: 13,
        fontFamily: theme.typography.family.medium,
        color: "#374151",
    },
    breakdownValue: {
        fontSize: 14,
        fontFamily: theme.typography.family.bold,
        color: "#111827",
    },
});
