import {
  ComplianceAlert,
  DashboardOverview,
  Fund,
  Investor,
  JourneyRequest,
  JourneyRequestInput,
  OnboardingApplication,
  SubscriptionOrder,
} from "@/lib/types";
import { withDatabase } from "@/lib/server/db";

function generateId(prefix: string): string {
  return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
}

export const giftRepository = {
  async getInvestors(): Promise<Investor[]> {
    return withDatabase(async (db) => {
      const data = await db.getData();
      return data.investors;
    });
  },

  async getFunds(): Promise<Fund[]> {
    return withDatabase(async (db) => {
      const data = await db.getData();
      return data.funds;
    });
  },

  async getComplianceAlerts(): Promise<ComplianceAlert[]> {
    return withDatabase(async (db) => {
      const data = await db.getData();
      return data.complianceAlerts;
    });
  },

  async getReports() {
    return withDatabase(async (db) => {
      const data = await db.getData();
      return data.reports;
    });
  },

  async getOnboardingApplications(): Promise<OnboardingApplication[]> {
    return withDatabase(async (db) => {
      const data = await db.getData();
      return data.onboardingApplications;
    });
  },

  async getJourneyRequests(): Promise<JourneyRequest[]> {
    return withDatabase(async (db) => {
      const data = await db.getData();
      return data.journeyRequests;
    });
  },

  async createJourneyRequest(payload: JourneyRequestInput): Promise<JourneyRequest> {
    return withDatabase(async (db) => {
      const data = await db.getData();
      const request: JourneyRequest = {
        ...payload,
        id: generateId("JRNY"),
        status: "UNDER_REVIEW",
        decisionReason: "Pending rule evaluation",
        createdAt: new Date().toISOString(),
      };
      data.journeyRequests.unshift(request);
      await db.saveData(data);
      return request;
    });
  },

  async updateJourneyRequestDecision(
    requestId: string,
    decision: Pick<JourneyRequest, "status" | "decisionReason">,
  ): Promise<JourneyRequest> {
    return withDatabase(async (db) => {
      const data = await db.getData();
      const request = data.journeyRequests.find((item) => item.id === requestId);
      if (!request) {
        throw new Error(`Journey request ${requestId} not found`);
      }

      request.status = decision.status;
      request.decisionReason = decision.decisionReason;
      await db.saveData(data);
      return request;
    });
  },

  async createOnboardingApplication(
    payload: Omit<OnboardingApplication, "id" | "status" | "createdAt">,
  ): Promise<OnboardingApplication> {
    return withDatabase(async (db) => {
      const data = await db.getData();
      const application: OnboardingApplication = {
        ...payload,
        id: generateId("APP"),
        status: "PENDING_KYC",
        createdAt: new Date().toISOString(),
      };
      data.onboardingApplications.unshift(application);
      await db.saveData(data);
      return application;
    });
  },

  async getSubscriptionOrders(): Promise<SubscriptionOrder[]> {
    return withDatabase(async (db) => {
      const data = await db.getData();
      return data.subscriptions;
    });
  },

  async createSubscriptionOrder(
    payload: Omit<SubscriptionOrder, "id" | "status" | "createdAt" | "settlementDate">,
  ): Promise<SubscriptionOrder> {
    return withDatabase(async (db) => {
      const data = await db.getData();
      const settlementDate = new Date();
      settlementDate.setDate(settlementDate.getDate() + 2);

      const order: SubscriptionOrder = {
        ...payload,
        id: generateId("ORD"),
        status: "RECEIVED",
        createdAt: new Date().toISOString(),
        settlementDate: settlementDate.toISOString().slice(0, 10),
      };

      data.subscriptions.unshift(order);
      await db.saveData(data);
      return order;
    });
  },

  async getDashboardOverview(): Promise<DashboardOverview> {
    return withDatabase(async (db) => {
      const data = await db.getData();
      const totalAumUsd = data.funds.reduce((sum, fund) => sum + fund.aumUsd, 0);
      const investorCount = data.investors.length;
      const avgTicketUsd =
        investorCount > 0
          ? Math.round(data.investors.reduce((sum, investor) => sum + investor.ticketSizeUsd, 0) / investorCount)
          : 0;

      const settledOrders = data.subscriptions.filter((order) => order.status === "SETTLED").length;
      const settlementSuccessRate =
        data.subscriptions.length > 0
          ? Number(((settledOrders / data.subscriptions.length) * 100).toFixed(2))
          : 100;

      return {
        totalAumUsd,
        investorCount,
        avgTicketUsd,
        onboardingTatDays: 4.1,
        settlementSuccessRate,
        navAccuracyRate: 99.93,
        complianceBreaches: data.complianceAlerts.filter((alert) => alert.status === "OPEN").length,
      };
    });
  },
};
