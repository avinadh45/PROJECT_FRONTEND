export type NotificationType = "booking_status" | "concern_status" | "reschedule" | "cancellation" | "refund";
export type ReferenceType = "booking" | "concern";

export interface Notification {
  id: string;
  type: "booking_status" | "concern_status" | "reschedule" | "cancellation" | "refund";
  title: string;
  message: string;
  referenceId: string;
  referenceType: "booking" | "concern";
  isRead: boolean;
  createdAt: string;
}

export interface NotificationList {
  items: Notification[];
  total: number;
}