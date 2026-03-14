import { NextRequest, NextResponse } from "next/server";
import { getRequestSession, unauthorizedResponse } from "@/lib/auth";
import { documentInputSchema } from "@/lib/schemas";
import { createDocumentRecord } from "@/lib/platform-store";

export async function POST(request: NextRequest) {
  const session = getRequestSession(request);
  if (!session) {
    return unauthorizedResponse();
  }

  const body = await request.json();
  const parsed = documentInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid document payload", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const document = createDocumentRecord(
    parsed.data.applicationId,
    parsed.data.type,
    parsed.data.fileName,
    parsed.data.text,
    session,
  );

  return NextResponse.json({ data: document }, { status: 201 });
}
