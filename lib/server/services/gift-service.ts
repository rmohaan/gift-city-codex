import { giftRepository } from "@/lib/server/repositories/gift-repository";
import { JourneyRequest, JourneyRequestInput, OnboardingApplication, SubscriptionOrder } from "@/lib/types";

function validateRequiredFields(fields: Record<string, unknown>): string[] {
  return Object.entries(fields)
    .filter(([, value]) => value === undefined || value === null || value === "")
    .map(([key]) => key);
}

export const giftService = {
  getDashboardOverview: giftRepository.getDashboardOverview,
  getInvestors: giftRepository.getInvestors,
  getFunds: giftRepository.getFunds,
  getComplianceAlerts: giftRepository.getComplianceAlerts,
  getReports: giftRepository.getReports,
  getOnboardingApplications: giftRepository.getOnboardingApplications,
  getJourneyRequests: giftRepository.getJourneyRequests,
  getSubscriptionOrders: giftRepository.getSubscriptionOrders,

  async createOnboardingApplication(
    payload: Omit<OnboardingApplication, "id" | "status" | "createdAt">,
  ) {
    const missing = validateRequiredFields(payload as Record<string, unknown>);
    if (missing.length > 0) {
      throw new Error(`Missing required fields: ${missing.join(", ")}`);
    }

    return giftRepository.createOnboardingApplication(payload);
  },

  async createSubscriptionOrder(
    payload: Omit<SubscriptionOrder, "id" | "status" | "createdAt" | "settlementDate">,
  ) {
    const missing = validateRequiredFields(payload as Record<string, unknown>);
    if (missing.length > 0) {
      throw new Error(`Missing required fields: ${missing.join(", ")}`);
    }

    if (payload.amountUsd <= 0) {
      throw new Error("amountUsd should be greater than 0");
    }

    return giftRepository.createSubscriptionOrder(payload);
  },

  async evaluateAndCreateJourneyRequest(payload: JourneyRequestInput): Promise<JourneyRequest> {
    const missing = validateRequiredFields(payload as unknown as Record<string, unknown>);
    if (missing.length > 0) {
      throw new Error(`Missing required fields: ${missing.join(", ")}`);
    }

    if (payload.amountUsd <= 0) {
      throw new Error("amountUsd should be greater than 0");
    }

    const created = await giftRepository.createJourneyRequest(payload);
    const decision = evaluateJourneyRules(payload);
    return giftRepository.updateJourneyRequestDecision(created.id, decision);
  },
};

export function evaluateJourneyRules(
  payload: JourneyRequestInput,
): Pick<JourneyRequest, "status" | "decisionReason"> {
  if (!payload.checks.passportProvided || !payload.checks.addressProofProvided || !payload.checks.taxIdProvided) {
    return {
      status: "REJECTED",
      decisionReason: "Core KYC documentation incomplete (passport/address proof/tax ID required).",
    };
  }

  switch (payload.journeyType) {
    case "USE_CASE_1_NRI_INBOUND": {
      if (payload.investorType !== "NRI_PROFESSIONAL") {
        return { status: "REJECTED", decisionReason: "Use Case 1 requires investorType NRI_PROFESSIONAL." };
      }
      if (!payload.checks.noPanAadhaarRequired) {
        return { status: "REJECTED", decisionReason: "No PAN/Aadhaar requirement control must be acknowledged." };
      }
      if ((payload.numberOfUnderlyingInvestors ?? 0) < 20) {
        return { status: "REJECTED", decisionReason: "Route-2 requires at least 20 pooled investors." };
      }
      if ((payload.singleInvestorCorpusPct ?? 100) > 25) {
        return { status: "REJECTED", decisionReason: "Route-2 breached: single investor >25% corpus." };
      }
      if ((payload.singleInvesteeExposurePct ?? 100) > 20) {
        return { status: "REJECTED", decisionReason: "Route-2 breached: single investee exposure >20%." };
      }
      return { status: "APPROVED", decisionReason: "NRI inbound journey approved with Route-2 controls satisfied." };
    }

    case "USE_CASE_2_INSTITUTIONAL_INBOUND": {
      if (payload.investorType !== "FOREIGN_INSTITUTION") {
        return { status: "REJECTED", decisionReason: "Use Case 2 requires investorType FOREIGN_INSTITUTION." };
      }
      if (payload.amountUsd < 150000) {
        return { status: "REJECTED", decisionReason: "Restricted institutional schemes require >= $150K commitment." };
      }
      if (!payload.checks.dueDiligenceCompleted || !payload.checks.governancePackApproved) {
        return {
          status: "REJECTED",
          decisionReason: "Institutional onboarding requires due diligence and governance package approval.",
        };
      }
      return { status: "APPROVED", decisionReason: "Institutional inbound journey approved." };
    }

    case "USE_CASE_3_LRS_OUTBOUND": {
      if (payload.investorType !== "INDIAN_RESIDENT_LRS") {
        return { status: "REJECTED", decisionReason: "Use Case 3 requires investorType INDIAN_RESIDENT_LRS." };
      }
      if (!payload.checks.lrsDeclarationSubmitted || !payload.checks.formA2Submitted) {
        return { status: "REJECTED", decisionReason: "LRS declaration and Form A2 are mandatory for outbound flow." };
      }
      if ((payload.lrsAmountUsd ?? payload.amountUsd) > 250000) {
        return { status: "REJECTED", decisionReason: "LRS remittance exceeds standard annual threshold of $250,000." };
      }
      return { status: "APPROVED", decisionReason: "LRS outbound journey approved with declaration controls." };
    }

    case "USE_CASE_4_FAMILY_OFFICE": {
      if (payload.investorType !== "OCI_FAMILY_OFFICE") {
        return { status: "REJECTED", decisionReason: "Use Case 4 requires investorType OCI_FAMILY_OFFICE." };
      }
      if (!payload.checks.familyConstitutionSigned) {
        return { status: "REJECTED", decisionReason: "Family constitution must be signed for FIF structuring." };
      }
      if ((payload.familyMemberCountries?.length ?? 0) < 2) {
        return {
          status: "REJECTED",
          decisionReason: "Family office pooling requires multi-jurisdiction participation (>=2 countries).",
        };
      }
      if (payload.amountUsd < 10000000) {
        return { status: "REJECTED", decisionReason: "Family office pooling scenario requires corpus >= $10M." };
      }
      return { status: "APPROVED", decisionReason: "Family office journey approved." };
    }

    default:
      return { status: "REJECTED", decisionReason: "Unsupported journey type." };
  }
}
