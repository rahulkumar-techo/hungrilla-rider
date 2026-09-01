import React from "react";
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    View,
    ViewStyle,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { theme } from "@/themes";
import { useRiderEarnings } from "../hooks/userRider";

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
    const parts = orderId.split("-");
    const suffix = parts[parts.length - 1];
    const middle = parts[parts.length - 2] ?? "";
    return `#${middle.slice(-4)}-${suffix}`;
};

const formatDate = (isoDate: string) => {
    const d = new Date(isoDate);
    if (isNaN(d.getTime())) return isoDate;
    return `${d.getDate().toString().padStart(2, "0")}/${(d.getMonth() + 1)
        .toString()
        .padStart(2, "0")}/${d.getFullYear()}`;
};

interface EarningHistoryProps {
    style?: ViewStyle | ViewStyle[];
}

// ---- Main Component ----
const EarningHistory = ({ style }: EarningHistoryProps) => {
    const { data, isLoading, error } = useRiderEarnings();

    // console.log(data)

    // 1. Defensively extract the trips array to prevent runtime crashes if undefined or wrapped in data.data
    const trips = Array.isArray(data?.trips)
        ? data.trips
        : Array.isArray((data as any)?.data?.trips)
        ? (data as any).data.trips
        : [];

    // 2. Safely sort by creation date and keep latest 5 trips in descending order
    const filterData = [...trips]
        .sort(
            (a, b) =>
                new Date(b?.createdAt ?? 0).getTime() -
                new Date(a?.createdAt ?? 0).getTime()
        )
        .slice(0, 5);

    // 3. Loading state
    if (isLoading) {
        return (
            <Card style={[styles.centered]}>
                <ActivityIndicator size="small" color={theme.colors.primary[500]} />
            </Card>
        );
    }

    // 4. Error state or missing data payload
    if (error || !data) {
        return (
            <Card style={[styles.centered]}>
                <Ionicons name="alert-circle-outline" size={22} color={theme.colors.danger[500]} />
                <Text style={styles.errorText}>Couldn&apos;t load earnings history</Text>
            </Card>
        );
    }

    // 5. Empty state check using safe extracted array (fixes crash on undefined data.trips)
    if (filterData.length === 0) {
        return (
            <Card style={[styles.centered]}>
                <View style={styles.emptyIconBox}>
                    <Ionicons name="receipt-outline" size={24} color={theme.colors.text.disabled} />
                </View>
                <Text style={styles.emptyTitle}>No earnings yet</Text>
                <Text style={styles.emptySubtitle}>Completed deliveries will appear here.</Text>
            </Card>
        );
    }

    return (
        <Card style={style}>
            <View style={styles.headerRow}>
                <View style={styles.headerLeft}>
                    <Ionicons name="receipt-outline" size={18} color={theme.colors.text.primary} />
                    <Text style={styles.headerTitle}>Recent Trips</Text>
                </View>
                <View style={styles.unpaidBadge}>
                    <Text style={styles.unpaidText}>Unpaid ₹{data?.unpaidTotal ?? 0}</Text>
                </View>
            </View>

            {filterData.map((trip, index) => {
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
                                <View>
                                    <Text style={styles.orderId}>{formatOrderId(trip.orderId)}</Text>
                                    <Text style={styles.tripMeta}>
                                        <Text
                                            style={[
                                                styles.statusTag,
                                                isSettled ? styles.statusSettled : styles.statusPending,
                                            ]}
                                        >
                                            {(trip.status || "PENDING").toUpperCase()}
                                        </Text>
                                        {"  •  "}
                                        {formatDate(trip.createdAt)}
                                    </Text>
                                </View>
                            </View>
                            <Text style={styles.amount}>+₹{trip.amount ?? 0}</Text>
                        </View>

                        {index < filterData.length - 1 && <View style={styles.divider} />}
                    </View>
                );
            })}
        </Card>
    );
};

export default EarningHistory;

const styles = StyleSheet.create({
    card: {
        backgroundColor: theme.colors.surface.primary,
        // borderRadius: theme.radius.lg,

        borderWidth: 1,
        borderColor: theme.colors.border.light,
        // ...theme.shadow.sm,
    },
    padded: {
        padding: theme.spacing[4],
    },
    centered: {
        justifyContent: "center",
        alignItems: "center",
        minHeight: 120,
        gap: 8,
    },
    emptyIconBox: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: theme.colors.surface.disabled,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 4,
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
    },
    errorText: {
        fontSize: 13,
        fontFamily: theme.typography.family.medium,
        color: theme.colors.text.secondary,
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
    unpaidBadge: {
        backgroundColor: theme.colors.warning[50],
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: theme.radius.full,
        borderWidth: 1,
        borderColor: theme.colors.warning[100],
    },
    unpaidText: {
        fontSize: 12,
        fontFamily: theme.typography.family.semiBold,
        color: theme.colors.warning[500],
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
        fontSize: 12,
        fontFamily: theme.typography.family.regular,
        color: theme.colors.text.tertiary,
        marginTop: 2,
    },
    statusTag: {
        fontFamily: theme.typography.family.medium,
        fontSize: 11,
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
    },
    divider: {
        height: 1,
        backgroundColor: theme.colors.border.light,
    },
});
