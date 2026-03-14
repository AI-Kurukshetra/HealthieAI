import { NextRequest, NextResponse } from "next/server";
import { getRequestSession, unauthorizedResponse } from "@/lib/auth";
import { getAdminSnapshot, getStore } from "@/lib/platform-store";

export async function GET(request: NextRequest) {
  const session = getRequestSession(request);
  if (!session) {
    return unauthorizedResponse();
  }

  return NextResponse.json({ data: getAdminSnapshot() });
}

export async function PATCH(request: NextRequest) {
  const session = getRequestSession(request);
  if (!session) {
    return unauthorizedResponse();
  }

  const body = await request.json();
  const store = getStore();
  store.adminSettings = {
    ...store.adminSettings,
    ...body,
  };

  return NextResponse.json({ data: getAdminSnapshot() });
}
