import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { apiFetchJson } from "@/lib/http-client";
import {
  ComplianceAlert,
  DashboardOverview,
  Fund,
  Investor,
  JourneyRequest,
  JourneyRequestInput,
  OnboardingApplication,
  ReportSnapshot,
  InvestorType,
} from "@/lib/types";

export interface DashboardState {
  overview: DashboardOverview | null;
  investors: Investor[];
  funds: Fund[];
  alerts: ComplianceAlert[];
  reports: ReportSnapshot[];
  applications: OnboardingApplication[];
  journeys: JourneyRequest[];
  loading: boolean;
  submitting: boolean;
  journeySubmitting: boolean;
  error: string | null;
}

export interface OnboardingFormPayload {
  investorName: string;
  investorType: InvestorType;
  passportNumber: string;
  taxId: string;
  country: string;
}

export interface DashboardInitialData {
  overview: DashboardOverview;
  investors: Investor[];
  funds: Fund[];
  alerts: ComplianceAlert[];
  reports: ReportSnapshot[];
  applications: OnboardingApplication[];
  journeys: JourneyRequest[];
}

const initialState: DashboardState = {
  overview: null,
  investors: [],
  funds: [],
  alerts: [],
  reports: [],
  applications: [],
  journeys: [],
  loading: false,
  submitting: false,
  journeySubmitting: false,
  error: null,
};

export const refreshDashboard = createAsyncThunk("dashboard/refresh", async () => {
  const [overview, investors, funds, alerts, reports, applications, journeys] = await Promise.all([
    apiFetchJson<DashboardOverview>("/api/dashboard/overview"),
    apiFetchJson<Investor[]>("/api/investors"),
    apiFetchJson<Fund[]>("/api/funds"),
    apiFetchJson<ComplianceAlert[]>("/api/compliance/alerts"),
    apiFetchJson<ReportSnapshot[]>("/api/reports"),
    apiFetchJson<OnboardingApplication[]>("/api/onboarding/applications"),
    apiFetchJson<JourneyRequest[]>("/api/journeys"),
  ]);

  return {
    overview,
    investors,
    funds,
    alerts,
    reports,
    applications,
    journeys,
  };
});

export const submitOnboardingApplication = createAsyncThunk(
  "dashboard/submitOnboardingApplication",
  async (payload: OnboardingFormPayload, { dispatch }) => {
    await apiFetchJson<OnboardingApplication>("/api/onboarding/applications", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    await dispatch(refreshDashboard());
    return true;
  },
);

export const submitJourneyRequest = createAsyncThunk(
  "dashboard/submitJourneyRequest",
  async (payload: JourneyRequestInput, { dispatch }) => {
    await apiFetchJson<JourneyRequest>("/api/journeys", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    await dispatch(refreshDashboard());
    return true;
  },
);

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {
    hydrateDashboard(state, action: PayloadAction<DashboardInitialData>) {
      state.overview = action.payload.overview;
      state.investors = action.payload.investors;
      state.funds = action.payload.funds;
      state.alerts = action.payload.alerts;
      state.reports = action.payload.reports;
      state.applications = action.payload.applications;
      state.journeys = action.payload.journeys;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(refreshDashboard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(refreshDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.overview = action.payload.overview;
        state.investors = action.payload.investors;
        state.funds = action.payload.funds;
        state.alerts = action.payload.alerts;
        state.reports = action.payload.reports;
        state.applications = action.payload.applications;
        state.journeys = action.payload.journeys;
      })
      .addCase(refreshDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Failed to refresh dashboard";
      })
      .addCase(submitOnboardingApplication.pending, (state) => {
        state.submitting = true;
        state.error = null;
      })
      .addCase(submitOnboardingApplication.fulfilled, (state) => {
        state.submitting = false;
      })
      .addCase(submitOnboardingApplication.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.error.message ?? "Submission failed";
      })
      .addCase(submitJourneyRequest.pending, (state) => {
        state.journeySubmitting = true;
        state.error = null;
      })
      .addCase(submitJourneyRequest.fulfilled, (state) => {
        state.journeySubmitting = false;
      })
      .addCase(submitJourneyRequest.rejected, (state, action) => {
        state.journeySubmitting = false;
        state.error = action.error.message ?? "Journey submission failed";
      });
  },
});

export const { hydrateDashboard } = dashboardSlice.actions;
export const dashboardReducer = dashboardSlice.reducer;
