import { NextRequest, NextResponse } from "next/server";
import {
  clearSessionResponse,
  createSessionResponse,
  getRequestSession,
  getServerSession,
} from "@/lib/auth";
import { authInputSchema } from "@/lib/schemas";

export async function GET() {
  const session = getServerSession();
  return NextResponse.json({ data: session });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));

  if (body?.action === "logout") {
    return clearSessionResponse();
  }

  const parsed = authInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid login payload", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  return createSessionResponse(parsed.data.role);
}

export async function DELETE(request: NextRequest) {
  const session = getRequestSession(request);
  if (!session) {
    return NextResponse.json({ data: null });
  }

  return clearSessionResponse();
}
