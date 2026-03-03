import { NextResponse } from "next/server";
import { getSessionUser, unauthorizedResponse } from "@/lib/server/route-auth";
import { giftService } from "@/lib/server/services/gift-service";

export const runtime = "nodejs";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return unauthorizedResponse();
  }

  const overview = await giftService.getDashboardOverview();
  return NextResponse.json({ data: overview });
}
