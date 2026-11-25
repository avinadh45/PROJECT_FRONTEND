export type WalletTransactionType = "credit" | "debit";
export type WalletTransactionSource =
  | "invoice_payout" | "platform_fee" | "subscription"
  | "advance_payout" | "advance_fee" | "advance_refund" | "advance_fee_refund";
export type WalletReferenceType = "invoice" | "subscription"| "booking"  ;
export type WalletTransactionStatus = "completed" | "pending" | "failed";

export interface WalletTransaction { 

    id: string;
    type: WalletTransactionType;
    amount:number;
    source:WalletTransactionSource; 
    referenceType:  WalletReferenceType;
    referenceId: string;
    status: WalletTransactionStatus;
    balanceAfter: number;
    description: string | null;
    createdAt: string;
}


export interface WalletPagination { 

    page:number;
    limit:number;
    total:number;
    totalPages:number 
}

export interface WalletResponse { 

    balance: number;
    currency: string;
    transactions: WalletTransaction[];
    pagination: WalletPagination
}

