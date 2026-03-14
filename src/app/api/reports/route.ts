import { NextRequest, NextResponse } from "next/server";
import { getRequestSession, unauthorizedResponse } from "@/lib/auth";
import { createGenericRecord, getReportsSnapshot } from "@/lib/platform-store";

export async function GET(request: NextRequest) {
  const session = getRequestSession(request);
  if (!session) {
    return unauthorizedResponse();
  }

  return NextResponse.json({ data: getReportsSnapshot() });
}

export async function POST(request: NextRequest) {
  const session = getRequestSession(request);
  if (!session) {
    return unauthorizedResponse();
  }

  const body = await request.json();
  const report = createGenericRecord("reports", body, session);
  return NextResponse.json({ data: report }, { status: 201 });
}
