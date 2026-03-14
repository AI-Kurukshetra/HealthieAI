import { NextRequest, NextResponse } from "next/server";
import { getRequestSession, unauthorizedResponse } from "@/lib/auth";
import { createGenericRecord, listResource } from "@/lib/platform-store";

export async function GET(request: NextRequest) {
  const session = getRequestSession(request);
  if (!session) {
    return unauthorizedResponse();
  }

  return NextResponse.json({ data: listResource("integrations") });
}

export async function POST(request: NextRequest) {
  const session = getRequestSession(request);
  if (!session) {
    return unauthorizedResponse();
  }

  const body = await request.json();
  const integration = createGenericRecord("integrations", body, session);
  return NextResponse.json({ data: integration }, { status: 201 });
}
