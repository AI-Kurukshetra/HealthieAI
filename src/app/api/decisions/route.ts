import { NextRequest, NextResponse } from "next/server";
import { getRequestSession, unauthorizedResponse } from "@/lib/auth";
import { decisionInputSchema } from "@/lib/schemas";
import { createDecisionRecord, listResource } from "@/lib/platform-store";

export async function GET(request: NextRequest) {
  const session = getRequestSession(request);
  if (!session) {
    return unauthorizedResponse();
  }

  return NextResponse.json({ data: listResource("decisions") });
}

export async function POST(request: NextRequest) {
  const session = getRequestSession(request);
  if (!session) {
    return unauthorizedResponse();
  }

  const body = await request.json();
  const parsed = decisionInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid decision payload", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const decision = createDecisionRecord(
    parsed.data.applicationId,
    parsed.data.outcome,
    parsed.data.reason,
    session,
  );

  return NextResponse.json({ data: decision }, { status: 201 });
}
