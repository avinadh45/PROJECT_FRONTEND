export const formatRupees = (n:number) => `₹${n.toLocaleString("en-IN")}`; 

export const formatCompact = (n:number) =>

     n >= 100000 ? `${+(n / 100000).toFixed(1)}L` : n >= 1000 ? `${+(n / 1000).toFixed(1)}k` : String(n);

export function formatTrendLabel(key: string, granularity: "day" | "month"): string {
  return granularity === "month"
    ? new Date(`${key}-01T00:00:00`).toLocaleDateString("en-IN", { month: "short" })
    : new Date(`${key}T00:00:00`).toLocaleDateString("en-IN", { weekday: "short" });
}

export const STATUS_META: Record<string, { label: string; color: string }> = {
  confirmed: { label: "Upcoming", color: "#3b82f6" },
  assigned: { label: "Assigned", color: "#8b5cf6" },
  "in-progress": { label: "In progress", color: "#f59e0b" },
  completed: { label: "Completed", color: "#10b981" },
  cancelled: { label: "Cancelled", color: "#ef4444" },
};

export const statusMeta = (status: string) => STATUS_META[status] ?? { label: status, color: "#94a3b8" };
