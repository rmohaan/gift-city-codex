import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { StoreProvider } from "@/components/providers/store-provider";
import { AUTH_COOKIE_NAME, parseSessionToken } from "@/lib/server/auth";
import { giftService } from "@/lib/server/services/gift-service";

export default async function HomePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  const user = parseSessionToken(token);

  if (!user) {
    redirect("/login");
  }

  const [overview, investors, funds, alerts, reports, applications, journeys] = await Promise.all([
    giftService.getDashboardOverview(),
    giftService.getInvestors(),
    giftService.getFunds(),
    giftService.getComplianceAlerts(),
    giftService.getReports(),
    giftService.getOnboardingApplications(),
    giftService.getJourneyRequests(),
  ]);

  const initialData = {
    overview,
    investors,
    funds,
    alerts,
    reports,
    applications,
    journeys,
  };

  return (
    <StoreProvider initialData={initialData} user={user}>
      <DashboardShell />
    </StoreProvider>
  );
}
