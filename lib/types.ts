export type InvestorType =
  | "NRI_PROFESSIONAL"
  | "OCI_FAMILY_OFFICE"
  | "FOREIGN_INSTITUTION"
  | "GLOBAL_HNI"
  | "INDIAN_RESIDENT_LRS";

export type RiskLevel = "LOW" | "MODERATE" | "HIGH";

export type FundCategory =
  | "INBOUND_EQUITY"
  | "INSTITUTIONAL_INBOUND"
  | "OUTBOUND_GLOBAL"
  | "FAMILY_INVESTMENT";

export type ComplianceSeverity = "INFO" | "WARNING" | "CRITICAL";
export type JourneyType =
  | "USE_CASE_1_NRI_INBOUND"
  | "USE_CASE_2_INSTITUTIONAL_INBOUND"
  | "USE_CASE_3_LRS_OUTBOUND"
  | "USE_CASE_4_FAMILY_OFFICE";

export interface Investor {
  id: string;
  name: string;
  type: InvestorType;
  domicileCountry: string;
  ticketSizeUsd: number;
  onboardingStatus: "PENDING" | "UNDER_REVIEW" | "APPROVED";
  createdAt: string;
}

export interface Fund {
  id: string;
  name: string;
  category: FundCategory;
  baseCurrency: "USD" | "EUR" | "GBP" | "SGD";
  minInvestmentUsd: number;
  aumUsd: number;
  riskLevel: RiskLevel;
  activeInvestors: number;
}

export interface SubscriptionOrder {
  id: string;
  investorId: string;
  fundId: string;
  amountUsd: number;
  status: "RECEIVED" | "ALLOCATED" | "SETTLED";
  settlementDate: string;
  createdAt: string;
}

export interface OnboardingApplication {
  id: string;
  investorName: string;
  investorType: InvestorType;
  passportNumber: string;
  taxId: string;
  country: string;
  status: "PENDING_KYC" | "SCREENING" | "APPROVED" | "REJECTED";
  createdAt: string;
}

export interface UseCaseChecks {
  passportProvided: boolean;
  addressProofProvided: boolean;
  taxIdProvided: boolean;
  noPanAadhaarRequired: boolean;
  lrsDeclarationSubmitted?: boolean;
  formA2Submitted?: boolean;
  dueDiligenceCompleted?: boolean;
  governancePackApproved?: boolean;
  familyConstitutionSigned?: boolean;
}

export interface JourneyRequestInput {
  investorName: string;
  investorType: InvestorType;
  journeyType: JourneyType;
  amountUsd: number;
  fundId: string;
  domicileCountry: string;
  checks: UseCaseChecks;
  numberOfUnderlyingInvestors?: number;
  singleInvestorCorpusPct?: number;
  singleInvesteeExposurePct?: number;
  lrsAmountUsd?: number;
  familyMemberCountries?: string[];
}

export interface JourneyRequest extends JourneyRequestInput {
  id: string;
  status: "APPROVED" | "REJECTED" | "UNDER_REVIEW";
  decisionReason: string;
  createdAt: string;
}

export interface ComplianceAlert {
  id: string;
  title: string;
  severity: ComplianceSeverity;
  control: string;
  status: "OPEN" | "MITIGATED";
  createdAt: string;
}

export interface ReportSnapshot {
  id: string;
  reportType: "FACTSHEET" | "QUARTERLY_REVIEW" | "TAX_SUMMARY";
  period: string;
  generatedAt: string;
  deliveryStatus: "PUBLISHED" | "QUEUED";
}

export interface DashboardOverview {
  totalAumUsd: number;
  investorCount: number;
  avgTicketUsd: number;
  onboardingTatDays: number;
  settlementSuccessRate: number;
  navAccuracyRate: number;
  complianceBreaches: number;
}

export interface MockDatabase {
  investors: Investor[];
  funds: Fund[];
  subscriptions: SubscriptionOrder[];
  onboardingApplications: OnboardingApplication[];
  journeyRequests: JourneyRequest[];
  complianceAlerts: ComplianceAlert[];
  reports: ReportSnapshot[];
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "OPS_ADMIN" | "COMPLIANCE_OFFICER" | "RELATIONSHIP_MANAGER";
}
