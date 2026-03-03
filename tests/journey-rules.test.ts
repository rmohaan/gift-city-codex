import { describe, expect, it } from "vitest";
import { evaluateJourneyRules } from "@/lib/server/services/gift-service";
import { JourneyRequestInput } from "@/lib/types";

function basePayload(overrides: Partial<JourneyRequestInput>): JourneyRequestInput {
  return {
    investorName: "Test Investor",
    investorType: "NRI_PROFESSIONAL",
    journeyType: "USE_CASE_1_NRI_INBOUND",
    amountUsd: 100000,
    fundId: "FUND-01",
    domicileCountry: "United States",
    checks: {
      passportProvided: true,
      addressProofProvided: true,
      taxIdProvided: true,
      noPanAadhaarRequired: true,
      dueDiligenceCompleted: true,
      governancePackApproved: true,
      lrsDeclarationSubmitted: true,
      formA2Submitted: true,
      familyConstitutionSigned: true,
    },
    numberOfUnderlyingInvestors: 25,
    singleInvestorCorpusPct: 18,
    singleInvesteeExposurePct: 15,
    lrsAmountUsd: 100000,
    familyMemberCountries: ["India", "UK"],
    ...overrides,
  };
}

describe("journey rule engine", () => {
  it("approves use-case 1 when route-2 controls pass", () => {
    const decision = evaluateJourneyRules(basePayload({}));
    expect(decision.status).toBe("APPROVED");
  });

  it("enforces use-case 2 institutional checks", () => {
    const decision = evaluateJourneyRules(
      basePayload({
        journeyType: "USE_CASE_2_INSTITUTIONAL_INBOUND",
        investorType: "FOREIGN_INSTITUTION",
        amountUsd: 150000,
      }),
    );

    expect(decision.status).toBe("APPROVED");
  });

  it("rejects use-case 3 without LRS declarations", () => {
    const decision = evaluateJourneyRules(
      basePayload({
        journeyType: "USE_CASE_3_LRS_OUTBOUND",
        investorType: "INDIAN_RESIDENT_LRS",
        checks: {
          passportProvided: true,
          addressProofProvided: true,
          taxIdProvided: true,
          noPanAadhaarRequired: true,
          lrsDeclarationSubmitted: false,
          formA2Submitted: false,
        },
      }),
    );

    expect(decision.status).toBe("REJECTED");
    expect(decision.decisionReason).toContain("LRS declaration");
  });

  it("enforces use-case 4 minimum corpus", () => {
    const decision = evaluateJourneyRules(
      basePayload({
        journeyType: "USE_CASE_4_FAMILY_OFFICE",
        investorType: "OCI_FAMILY_OFFICE",
        amountUsd: 4000000,
      }),
    );

    expect(decision.status).toBe("REJECTED");
    expect(decision.decisionReason).toContain("$10M");
  });
});
