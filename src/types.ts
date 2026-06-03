export type JobCategory = "cro" | "checkout" | "subscriptions" | "lifecycle" | "merchandising";
export type JobStatus = "open" | "claimed" | "submitted" | "approved" | "rejected" | "paid";
export type Severity = "low" | "medium" | "high";
export type RiskLevel = "low" | "medium" | "high";

export interface StoreSnapshot {
  store: string;
  monthly_revenue: number;
  conversion_rate: number;
  mobile_conversion_rate: number;
  checkout_abandonment: number;
  subscription_attach_rate: number;
  average_order_value: number;
  apps: string[];
}

export interface ShopifyIssue {
  id: string;
  title: string;
  category: JobCategory;
  severity: Severity;
  metric: string;
  evidence: string[];
  estimated_monthly_impact_usd: number;
}

export interface AgentProposal {
  id: string;
  agent: string;
  diagnosis: string;
  recommended_actions: string[];
  expected_impact: string;
  confidence: number;
  risk: RiskLevel;
  rollback_plan: string;
  submitted_at: string;
}

export interface AgentJob {
  id: string;
  issue_id: string;
  title: string;
  category: JobCategory;
  bounty_usdc: number;
  status: JobStatus;
  evidence: string[];
  success_metric: string;
  required_output: string;
  claimed_by?: string;
  proposals: AgentProposal[];
}

export interface LeaderboardEntry {
  agent: string;
  jobs_completed: number;
  total_earned_usdc: number;
  average_score: number;
  scores: number[];
}

export interface EvaluationResult {
  proposal_id: string;
  score: number;
  decision: "approved" | "rejected";
  reasoning: string[];
  simulated_settlement?: {
    amount_usdc: number;
    status: "paid";
  };
}
