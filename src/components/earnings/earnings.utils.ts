// Utility functions for formatting order IDs and date labels

export function formatOrderId(orderId?: string): string {
  if (!orderId) return "#N/A";
  const parts = orderId.split("-");
  const suffix = parts[parts.length - 1];
  const middle = parts[parts.length - 2] ?? "";
  return `#${middle.slice(-4)}-${suffix}`;
}

export function formatDate(isoDate?: string | null): string {
  if (!isoDate) return "";
  const d = new Date(isoDate);
  if (isNaN(d.getTime())) return isoDate;
  return `${d.getDate().toString().padStart(2, "0")}/${(d.getMonth() + 1)
    .toString()
    .padStart(2, "0")}/${d.getFullYear()} ${d.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  })}`;
}

export function formatDateGroupLabel(isoDate?: string | null): string {
  if (!isoDate) return "Earlier";
  const d = new Date(isoDate);
  if (isNaN(d.getTime())) return "Earlier";

  const now = new Date();
  const isToday =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();

  if (isToday) return "Today";

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday =
    d.getDate() === yesterday.getDate() &&
    d.getMonth() === yesterday.getMonth() &&
    d.getFullYear() === yesterday.getFullYear();

  if (isYesterday) return "Yesterday";

  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
