import { NextRequest, NextResponse } from "next/server";
import { getRequestSession, unauthorizedResponse } from "@/lib/auth";
import { getDashboardAnalytics } from "@/lib/platform-store";

export async function GET(request: NextRequest) {
  const session = getRequestSession(request);
  if (!session) {
    return unauthorizedResponse();
  }

  return NextResponse.json({ data: getDashboardAnalytics() });
}
