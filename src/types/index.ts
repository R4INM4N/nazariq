export type Sector =
  | 'Apparel & Textiles'
  | 'Restaurants & Cafés'
  | 'Independent Retail'
  | 'Growing SMEs';

export type VerificationStatus = 'Verified' | 'Estimate' | 'Illustrative';
export type ThreatLevel = 'Low' | 'Medium' | 'High';
export type ImpactLevel = 'Low' | 'Medium' | 'High';
export type SignalType = 'Pricing' | 'Customer' | 'Assortment' | 'Local Demand' | 'Channel';
export type SignalDirection = 'Opportunity' | 'Risk' | 'Neutral';
export type Sentiment = 'Positive' | 'Neutral' | 'Negative';
export type CrmStage = 'Discover' | 'Demonstrate' | 'Pilot' | 'Deliver' | 'Retain';
export type OfferTier =
  | 'Market Snapshot'
  | 'Detailed Intelligence Report'
  | 'Monthly Essentials'
  | 'Monthly Growth'
  | 'Custom Project';

export type RecommendationCategory =
  | 'Pricing'
  | 'Assortment'
  | 'Retention'
  | 'Positioning'
  | 'Operations'
  | 'Reporting';

export type RecommendationStatus =
  | 'Draft'
  | 'Needs Review'
  | 'Approved'
  | 'Applied'
  | 'Measured'
  | 'Rejected';

export type ReportType =
  | 'Market Snapshot'
  | 'Detailed Intelligence Report'
  | 'Monthly Intelligence Brief'
  | 'Custom Export';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  company_name: string;
  role: string;
  market_city: string;
  primary_sector: Sector;
  plan_tier: OfferTier;
  data_retention_days: number;
  allow_sample_data: boolean;
  created_at: string;
}

export interface Competitor {
  id: string;
  name: string;
  sector: Sector;
  location: string;
  positioning: string;
  avg_price_inr: number;
  price_band: string;
  primary_channel: string;
  strengths: string;
  gaps: string;
  source_name: string;
  observed_date: string;
  verification_status: VerificationStatus;
  threat_level: ThreatLevel;
  website_url?: string;
  is_sample?: boolean;
}

export interface MarketSignal {
  id: string;
  title: string;
  signal_type: SignalType;
  sector: Sector;
  summary: string;
  impact_level: ImpactLevel;
  direction: SignalDirection;
  source_name: string;
  source_url?: string;
  observed_date: string;
  confidence: ImpactLevel;
  is_estimate: boolean;
  is_sample?: boolean;
}

export interface CustomerFeedback {
  id: string;
  segment: Sector;
  theme: string;
  sentiment: Sentiment;
  quote: string;
  source_channel: string;
  consent_verified: boolean;
  observed_date: string;
  actionable_note: string;
  is_sample?: boolean;
}

export interface SalesRecord {
  id: string;
  period_label: string;
  record_date: string;
  category: string;
  channel: string;
  revenue_inr: number;
  cost_inr: number;
  orders_count: number;
  new_customers: number;
  repeat_customers: number;
  is_sample?: boolean;
}

export interface CrmClient {
  id: string;
  business_name: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  sector: Sector;
  city: string;
  stage: CrmStage;
  offer_tier: OfferTier;
  deal_value_inr: number;
  next_action: string;
  follow_up_date: string;
  notes: string;
  is_sample?: boolean;
}

export interface Recommendation {
  id: string;
  title: string;
  category: RecommendationCategory;
  priority: ImpactLevel;
  status: RecommendationStatus;
  plain_language_action: string;
  evidence_summary: string;
  assumptions: string;
  expected_impact: string;
  measurement_metric: string;
  reviewed_by?: string;
  reviewed_at?: string;
  outcome_notes?: string;
  is_sample?: boolean;
}

export interface ReportRecord {
  id: string;
  title: string;
  report_type: ReportType;
  sector: Sector;
  client_name: string;
  executive_summary: string;
  limitations_note: string;
  data_mode: 'Verified' | 'Mixed' | 'Illustrative';
  created_at: string;
  snapshot_payload?: {
    competitor_count: number;
    signal_count: number;
    feedback_count: number;
    approved_recommendations: number;
    total_revenue_inr: number;
    sources: string[];
  };
}

export interface ValidationSprintTask {
  id: string;
  period: string;
  milestone: string;
  target_label: string;
  current_count: number;
  target_count: number;
  evidence_note: string;
  is_sample?: boolean;
}

export interface AuditLog {
  id: string;
  action: string;
  entity_type: string;
  entity_label: string;
  created_at: string;
}

export interface WorkspaceData {
  competitors: Competitor[];
  signals: MarketSignal[];
  feedback: CustomerFeedback[];
  sales: SalesRecord[];
  clients: CrmClient[];
  recommendations: Recommendation[];
  reports: ReportRecord[];
  sprint: ValidationSprintTask[];
  auditLogs: AuditLog[];
}
