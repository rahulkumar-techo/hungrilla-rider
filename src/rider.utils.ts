import { RiderNotificationItem } from "./api/rider-api.type";

/**
 * Format full order UUID into a clean short identifier (e.g. #AB12CD)
 */
export const formatOrderId = (id: string): string => {
  if (!id) return "";
  const parts = id.split("-");
  if (parts.length > 1) {
    return `#${parts[parts.length - 1].toUpperCase()}`;
  }
  return `#${id.slice(-6).toUpperCase()}`;
};

/**
 * Format timestamp to 12-hour time string (e.g. "10:30 AM")
 */
export const formatTime = (isoString?: string | null): string => {
  if (!isoString) return "";
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return isoString;
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

/**
 * Format timestamp to human readable date string (e.g. "1 Sep, 2026")
 */
export const formatDate = (isoString?: string | null): string => {
  if (!isoString) return "";
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return isoString;
  return d.toLocaleDateString([], {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

/**
 * Format timestamp into relative or human-readable notification time
 */
export const formatNotificationTime = (isoString?: string | null): string => {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return isoString;

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMinutes < 1) return "Just now";
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString([], {
    day: "numeric",
    month: "short",
  });
};

/**
 * Get icon configuration based on notification type, category, or priority
 */
export const getNotificationIcon = (item: RiderNotificationItem) => {
  if (item.priority === "critical") {
    return { name: "alert-circle" as const, color: "#EF4444", bg: "#FEF2F2" };
  }
  if (item.type?.includes("delivery") || item.category === "delivery") {
    return { name: "bicycle" as const, color: "#10B981", bg: "#ECFDF5" };
  }
  if (item.type?.includes("order") || item.category === "orders") {
    return {
      name: "receipt-outline" as const,
      color: "#F59E0B",
      bg: "#FFFBEB",
    };
  }
  return {
    name: "notifications-outline" as const,
    color: "#3B82F6",
    bg: "#EFF6FF",
  };
};
