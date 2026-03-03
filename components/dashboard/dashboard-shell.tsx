"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FullPageLoader, Spinner } from "@/components/ui/loader";
import { Table, TBody, TD, TH, THead, TR } from "@/components/ui/table";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useAppDispatch, useAppSelector } from "@/lib/store/hooks";
import { logoutUser } from "@/lib/store/slices/auth-slice";
import { submitJourneyRequest, submitOnboardingApplication } from "@/lib/store/slices/dashboard-slice";
import { InvestorType, JourneyType } from "@/lib/types";

const investorTypeOptions: InvestorType[] = [
  "NRI_PROFESSIONAL",
  "OCI_FAMILY_OFFICE",
  "FOREIGN_INSTITUTION",
  "GLOBAL_HNI",
  "INDIAN_RESIDENT_LRS",
];

const journeyTypeOptions: JourneyType[] = [
  "USE_CASE_1_NRI_INBOUND",
  "USE_CASE_2_INSTITUTIONAL_INBOUND",
  "USE_CASE_3_LRS_OUTBOUND",
  "USE_CASE_4_FAMILY_OFFICE",
];

function currency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function DashboardShell() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { user, loggingOut } = useAppSelector((state) => state.auth);
  const { overview, investors, funds, alerts, reports, applications, journeys, loading, submitting, journeySubmitting, error } =
    useAppSelector((state) => state.dashboard);

  const [form, setForm] = useState({
    investorName: "",
    investorType: "NRI_PROFESSIONAL" as InvestorType,
    passportNumber: "",
    taxId: "",
    country: "",
  });

  const [journeyForm, setJourneyForm] = useState({
    investorName: "",
    investorType: "NRI_PROFESSIONAL" as InvestorType,
    journeyType: "USE_CASE_1_NRI_INBOUND" as JourneyType,
    amountUsd: 100000,
    fundId: "FUND-01",
    domicileCountry: "United States",
    passportProvided: true,
    addressProofProvided: true,
    taxIdProvided: true,
    noPanAadhaarRequired: true,
    dueDiligenceCompleted: false,
    governancePackApproved: false,
    lrsDeclarationSubmitted: false,
    formA2Submitted: false,
    familyConstitutionSigned: false,
    numberOfUnderlyingInvestors: 20,
    singleInvestorCorpusPct: 20,
    singleInvesteeExposurePct: 15,
    lrsAmountUsd: 100000,
    familyMemberCountries: "India,United Kingdom",
  });

  const openAlerts = useMemo(() => alerts.filter((alert) => alert.status === "OPEN"), [alerts]);

  async function onOnboardingSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const resultAction = await dispatch(submitOnboardingApplication(form));

    if (submitOnboardingApplication.fulfilled.match(resultAction)) {
      setForm({
        investorName: "",
        investorType: "NRI_PROFESSIONAL",
        passportNumber: "",
        taxId: "",
        country: "",
      });
    }
  }

  async function onJourneySubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload = {
      investorName: journeyForm.investorName,
      investorType: journeyForm.investorType,
      journeyType: journeyForm.journeyType,
      amountUsd: Number(journeyForm.amountUsd),
      fundId: journeyForm.fundId,
      domicileCountry: journeyForm.domicileCountry,
      checks: {
        passportProvided: journeyForm.passportProvided,
        addressProofProvided: journeyForm.addressProofProvided,
        taxIdProvided: journeyForm.taxIdProvided,
        noPanAadhaarRequired: journeyForm.noPanAadhaarRequired,
        dueDiligenceCompleted: journeyForm.dueDiligenceCompleted,
        governancePackApproved: journeyForm.governancePackApproved,
        lrsDeclarationSubmitted: journeyForm.lrsDeclarationSubmitted,
        formA2Submitted: journeyForm.formA2Submitted,
        familyConstitutionSigned: journeyForm.familyConstitutionSigned,
      },
      numberOfUnderlyingInvestors: Number(journeyForm.numberOfUnderlyingInvestors),
      singleInvestorCorpusPct: Number(journeyForm.singleInvestorCorpusPct),
      singleInvesteeExposurePct: Number(journeyForm.singleInvesteeExposurePct),
      lrsAmountUsd: Number(journeyForm.lrsAmountUsd),
      familyMemberCountries: journeyForm.familyMemberCountries
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    };

    await dispatch(submitJourneyRequest(payload));
  }

  async function onLogout() {
    const result = await dispatch(logoutUser());
    if (logoutUser.fulfilled.match(result)) {
      router.push("/login");
      router.refresh();
    }
  }

  if (!overview || loading) {
    return <FullPageLoader label="Loading portfolio intelligence and controls..." />;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-6 py-8">
      <header className="rounded-xl border border-slate-200 bg-gradient-to-r from-slate-900 via-blue-900 to-cyan-700 p-8 text-white shadow-lg">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-cyan-100">GIFT City IFSC Investment Platform</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">Foreign Capital Access for India-Focused Funds</h1>
            <p className="mt-3 max-w-4xl text-sm text-slate-100">
              End-to-end platform for all PRD journeys: NRI inbound, institutional inbound, LRS outbound, and family
              office structuring.
            </p>
          </div>
          <div className="space-y-2 text-right">
            <p className="text-xs text-cyan-100">Signed in as {user?.name ?? "-"}</p>
            <p className="text-xs text-cyan-100">{user?.role ?? "-"}</p>
            <div className="flex justify-end gap-2">
              <ThemeToggle />
              <Button variant="secondary" onClick={onLogout} disabled={loggingOut} className="h-9 px-3 text-xs">
                {loggingOut ? (
                  <span className="inline-flex items-center gap-2">
                    <Spinner />
                    Signing out
                  </span>
                ) : (
                  "Logout"
                )}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {error ? <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div> : null}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Total AUM" value={currency(overview.totalAumUsd)} note="Across active IFSC schemes" />
        <MetricCard label="Investors" value={String(overview.investorCount)} note="Onboarded investor profiles" />
        <MetricCard label="Avg Ticket" value={currency(overview.avgTicketUsd)} note="Mean commitment size" />
        <MetricCard label="Onboarding TAT" value={`${overview.onboardingTatDays} days`} note="Target <= 5 days" />
        <MetricCard
          label="Settlement SLA"
          value={`${overview.settlementSuccessRate}%`}
          note="Target >= 99.5% T+2"
        />
        <MetricCard label="NAV Accuracy" value={`${overview.navAccuracyRate}%`} note="Target >= 99.9%" />
        <MetricCard label="Open Alerts" value={String(openAlerts.length)} note="Real-time compliance monitoring" />
        <MetricCard label="Journey Decisions" value={String(journeys.length)} note="All use-cases evaluated" />
      </section>

      <section className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Fund Universe</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <Table>
              <THead>
                <TR>
                  <TH>Fund</TH>
                  <TH>Category</TH>
                  <TH>Base</TH>
                  <TH>Minimum</TH>
                  <TH>AUM</TH>
                  <TH>Investors</TH>
                </TR>
              </THead>
              <TBody>
                {funds.map((fund) => (
                  <TR key={fund.id}>
                    <TD className="font-medium text-slate-900">{fund.name}</TD>
                    <TD>{fund.category}</TD>
                    <TD>{fund.baseCurrency}</TD>
                    <TD>{currency(fund.minInvestmentUsd)}</TD>
                    <TD>{currency(fund.aumUsd)}</TD>
                    <TD>{fund.activeInvestors}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Compliance Alerts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {alerts.map((alert) => (
              <div key={alert.id} className="rounded-lg border border-slate-200 p-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-slate-900">{alert.title}</p>
                  <Badge tone={alert.severity === "CRITICAL" ? "danger" : "warning"}>{alert.severity}</Badge>
                </div>
                <p className="mt-1 text-xs text-slate-500">Control: {alert.control}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Investor Registry</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <Table>
              <THead>
                <TR>
                  <TH>Name</TH>
                  <TH>Type</TH>
                  <TH>Country</TH>
                  <TH>Ticket Size</TH>
                  <TH>Status</TH>
                </TR>
              </THead>
              <TBody>
                {investors.map((investor) => (
                  <TR key={investor.id}>
                    <TD className="font-medium text-slate-900">{investor.name}</TD>
                    <TD>{investor.type}</TD>
                    <TD>{investor.domicileCountry}</TD>
                    <TD>{currency(investor.ticketSizeUsd)}</TD>
                    <TD>
                      <Badge
                        tone={
                          investor.onboardingStatus === "APPROVED"
                            ? "success"
                            : investor.onboardingStatus === "UNDER_REVIEW"
                              ? "warning"
                              : "info"
                        }
                      >
                        {investor.onboardingStatus}
                      </Badge>
                    </TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Launch Onboarding</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-3" onSubmit={onOnboardingSubmit}>
              <Input
                placeholder="Investor name"
                value={form.investorName}
                onChange={(event) => setForm((prev) => ({ ...prev, investorName: event.target.value }))}
                required
              />
              <select
                className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900"
                value={form.investorType}
                onChange={(event) => setForm((prev) => ({ ...prev, investorType: event.target.value as InvestorType }))}
              >
                {investorTypeOptions.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              <Input
                placeholder="Passport number"
                value={form.passportNumber}
                onChange={(event) => setForm((prev) => ({ ...prev, passportNumber: event.target.value }))}
                required
              />
              <Input
                placeholder="Tax ID / TIN"
                value={form.taxId}
                onChange={(event) => setForm((prev) => ({ ...prev, taxId: event.target.value }))}
                required
              />
              <Input
                placeholder="Country"
                value={form.country}
                onChange={(event) => setForm((prev) => ({ ...prev, country: event.target.value }))}
                required
              />
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? (
                  <span className="inline-flex items-center gap-2">
                    <Spinner />
                    Submitting...
                  </span>
                ) : (
                  "Create KYC Application"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Use Case & Investor Journeys (All Scenarios)</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="grid gap-3 md:grid-cols-2" onSubmit={onJourneySubmit}>
              <Input
                placeholder="Investor name"
                value={journeyForm.investorName}
                onChange={(event) => setJourneyForm((prev) => ({ ...prev, investorName: event.target.value }))}
                required
              />
              <Input
                placeholder="Fund ID"
                value={journeyForm.fundId}
                onChange={(event) => setJourneyForm((prev) => ({ ...prev, fundId: event.target.value }))}
                required
              />
              <select
                className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900"
                value={journeyForm.investorType}
                onChange={(event) => setJourneyForm((prev) => ({ ...prev, investorType: event.target.value as InvestorType }))}
              >
                {investorTypeOptions.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              <select
                className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900"
                value={journeyForm.journeyType}
                onChange={(event) => setJourneyForm((prev) => ({ ...prev, journeyType: event.target.value as JourneyType }))}
              >
                {journeyTypeOptions.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              <Input
                type="number"
                placeholder="Amount USD"
                value={journeyForm.amountUsd}
                onChange={(event) => setJourneyForm((prev) => ({ ...prev, amountUsd: Number(event.target.value) }))}
                required
              />
              <Input
                placeholder="Domicile country"
                value={journeyForm.domicileCountry}
                onChange={(event) => setJourneyForm((prev) => ({ ...prev, domicileCountry: event.target.value }))}
                required
              />

              <Input
                type="number"
                placeholder="Underlying investors"
                value={journeyForm.numberOfUnderlyingInvestors}
                onChange={(event) =>
                  setJourneyForm((prev) => ({ ...prev, numberOfUnderlyingInvestors: Number(event.target.value) }))
                }
              />
              <Input
                type="number"
                placeholder="Single investor corpus %"
                value={journeyForm.singleInvestorCorpusPct}
                onChange={(event) => setJourneyForm((prev) => ({ ...prev, singleInvestorCorpusPct: Number(event.target.value) }))}
              />
              <Input
                type="number"
                placeholder="Single investee exposure %"
                value={journeyForm.singleInvesteeExposurePct}
                onChange={(event) => setJourneyForm((prev) => ({ ...prev, singleInvesteeExposurePct: Number(event.target.value) }))}
              />
              <Input
                type="number"
                placeholder="LRS amount USD"
                value={journeyForm.lrsAmountUsd}
                onChange={(event) => setJourneyForm((prev) => ({ ...prev, lrsAmountUsd: Number(event.target.value) }))}
              />
              <Input
                placeholder="Family member countries (comma separated)"
                value={journeyForm.familyMemberCountries}
                onChange={(event) => setJourneyForm((prev) => ({ ...prev, familyMemberCountries: event.target.value }))}
              />

              <div className="md:col-span-2 grid grid-cols-2 gap-2 text-xs text-slate-600">
                <label><input type="checkbox" checked={journeyForm.passportProvided} onChange={(e)=>setJourneyForm((p)=>({...p,passportProvided:e.target.checked}))} /> Passport</label>
                <label><input type="checkbox" checked={journeyForm.addressProofProvided} onChange={(e)=>setJourneyForm((p)=>({...p,addressProofProvided:e.target.checked}))} /> Address proof</label>
                <label><input type="checkbox" checked={journeyForm.taxIdProvided} onChange={(e)=>setJourneyForm((p)=>({...p,taxIdProvided:e.target.checked}))} /> Tax ID</label>
                <label><input type="checkbox" checked={journeyForm.noPanAadhaarRequired} onChange={(e)=>setJourneyForm((p)=>({...p,noPanAadhaarRequired:e.target.checked}))} /> No PAN/Aadhaar required</label>
                <label><input type="checkbox" checked={journeyForm.dueDiligenceCompleted} onChange={(e)=>setJourneyForm((p)=>({...p,dueDiligenceCompleted:e.target.checked}))} /> Due diligence complete</label>
                <label><input type="checkbox" checked={journeyForm.governancePackApproved} onChange={(e)=>setJourneyForm((p)=>({...p,governancePackApproved:e.target.checked}))} /> Governance pack approved</label>
                <label><input type="checkbox" checked={journeyForm.lrsDeclarationSubmitted} onChange={(e)=>setJourneyForm((p)=>({...p,lrsDeclarationSubmitted:e.target.checked}))} /> LRS declaration</label>
                <label><input type="checkbox" checked={journeyForm.formA2Submitted} onChange={(e)=>setJourneyForm((p)=>({...p,formA2Submitted:e.target.checked}))} /> Form A2 submitted</label>
                <label><input type="checkbox" checked={journeyForm.familyConstitutionSigned} onChange={(e)=>setJourneyForm((p)=>({...p,familyConstitutionSigned:e.target.checked}))} /> Family constitution signed</label>
              </div>

              <Button type="submit" className="md:col-span-2" disabled={journeySubmitting}>
                {journeySubmitting ? (
                  <span className="inline-flex items-center gap-2">
                    <Spinner />
                    Evaluating controls...
                  </span>
                ) : (
                  "Submit Journey for Decision"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Journey Decision Ledger</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {journeys.slice(0, 8).map((journey) => (
              <div key={journey.id} className="rounded-lg border border-slate-200 p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-slate-900">{journey.journeyType}</p>
                  <Badge tone={journey.status === "APPROVED" ? "success" : journey.status === "REJECTED" ? "danger" : "warning"}>
                    {journey.status}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-slate-500">{journey.investorName}</p>
                <p className="mt-1 text-xs text-slate-600">{journey.decisionReason}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Onboarding Applications</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {applications.slice(0, 5).map((application) => (
              <div key={application.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
                <div>
                  <p className="text-sm font-medium text-slate-900">{application.investorName}</p>
                  <p className="text-xs text-slate-500">
                    {application.investorType} • {application.country}
                  </p>
                </div>
                <Badge tone={application.status === "APPROVED" ? "success" : "info"}>{application.status}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Reporting Pipeline</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {reports.map((report) => (
              <div key={report.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3">
                <div>
                  <p className="text-sm font-medium text-slate-900">{report.reportType}</p>
                  <p className="text-xs text-slate-500">Period: {report.period}</p>
                </div>
                <Badge tone={report.deliveryStatus === "PUBLISHED" ? "success" : "warning"}>{report.deliveryStatus}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function MetricCard({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</p>
        <p className="mt-2 text-2xl font-semibold text-slate-900">{value}</p>
        <p className="mt-1 text-xs text-slate-500">{note}</p>
      </CardContent>
    </Card>
  );
}
