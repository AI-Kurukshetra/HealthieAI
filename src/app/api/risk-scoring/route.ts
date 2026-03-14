import { NextRequest, NextResponse } from "next/server";
import { getRequestSession, unauthorizedResponse } from "@/lib/auth";
import { getApplicationDetail, listResource } from "@/lib/platform-store";

export async function GET(request: NextRequest) {
  const session = getRequestSession(request);
  if (!session) {
    return unauthorizedResponse();
  }

  return NextResponse.json({ data: listResource("scores") });
}

export async function POST(request: NextRequest) {
  const session = getRequestSession(request);
  if (!session) {
    return unauthorizedResponse();
  }

  const body = await request.json();
  const applicationId = body?.applicationId as string | undefined;
  if (!applicationId) {
    return NextResponse.json({ error: "applicationId is required" }, { status: 400 });
  }

  const detail = getApplicationDetail(applicationId);
  if (!detail) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 });
  }

  return NextResponse.json({
    data: {
      score: detail.score,
      risk: detail.risk,
      decisionContext: {
        riskDrivers: detail.risk?.keyDrivers ?? [],
        explanation: detail.score?.explanation ?? [],
      },
    },
  });
}
