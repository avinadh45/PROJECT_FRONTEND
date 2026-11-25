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
