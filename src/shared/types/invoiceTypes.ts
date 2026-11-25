export interface InvoiceItem {
  description: string;
  sparePart?: string;
  quantity: number;
  cost: number;
}

export type InvoicePaymentStatus = "pending" | "paid" | "failed";

export interface Invoice {
  id: string;
  bookingId: string;
  items: InvoiceItem[];
  subtotal: number;
  advancePaid: number;
  balanceDue: number;
  paymentStatus: InvoicePaymentStatus;
  paymentId?: string;
  generatedAt: string;
}

export interface ServiceCenterInvoice extends Invoice {
  platformFeePercentage: number;
  platformFeeAmount: number;
  serviceCenterPayout: number;
}

export interface PaymentOrder {
  orderId: string;
  amount: number;
  currency: string;
}