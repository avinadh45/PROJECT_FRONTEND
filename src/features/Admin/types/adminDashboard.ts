export interface AttentionRow {
  count: number;
  oldestAt: string | null;
}

export interface AdminAttention { 

  pendingVerifications: AttentionRow;
  staleConcerns: AttentionRow;
  subscriptionIssues: { expired: number; expiringSoon: number };
  totalIssues: number;
}

export interface StatWithChange { 

    value:number;
    changePct: number | null
}

export interface AdminSummary { 

    totalUsers : StatWithChange;
    totalGarage: StatWithChange;
    totalBookings :StatWithChange;
    platformRevenue: StatWithChange;
    approvedGarage: number;
    activeGarage: number; 
    subscriptionGarage: number;
    pendingApprovels:number
}

export type  TrendRange = "week" | "month";  


export interface AdminTrends { 

    labels: string[];
  bookings: number[];
  revenue: number[];
}


export type VerificationStatus = "pending" | "approved" | "rejected";


export interface RecentApplication  { 

    id:string;
    name:string;
    ownerName:string;
    city:string;
    status:VerificationStatus
    createdAt: string;
}

export interface AdminVerification{

    counts: Record< VerificationStatus, number>
    recent: RecentApplication[];
}

export interface StatWithChange {
  value: number;
  changePct: number | null;
}

export interface AdminSummary {
  totalUsers: StatWithChange;
  totalGarages: StatWithChange;
  totalBookings: StatWithChange;
  platformRevenue: StatWithChange;
  approvedGarages: number;
  activeGarages: number;
  subscribedGarages: number;
  pendingApprovals: number;
}

export interface AdminProfile { 

  id:string;
  name:string;
  email:string;
  role:string;
  createdAt: string;
}