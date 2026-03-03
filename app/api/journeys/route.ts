import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, unauthorizedResponse } from "@/lib/server/route-auth";
import { giftService } from "@/lib/server/services/gift-service";

export const runtime = "nodejs";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return unauthorizedResponse();
  }

  const journeys = await giftService.getJourneyRequests();
  return NextResponse.json({ data: journeys });
}

export async function POST(request: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return unauthorizedResponse();
  }

  try {
    const payload = await request.json();
    const result = await giftService.evaluateAndCreateJourneyRequest(payload);
    return NextResponse.json({ data: result }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 400 },
    );
  }
}
