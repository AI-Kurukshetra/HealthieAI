import { NextRequest, NextResponse } from "next/server";
import { getRequestSession, unauthorizedResponse } from "@/lib/auth";
import { getMappedResource } from "@/lib/resource-map";
import {
  createApplicationRecord,
  createDocumentRecord,
  createGenericRecord,
  createRuleRecord,
  getDashboardAnalytics,
  listResource,
} from "@/lib/platform-store";
import { applicationInputSchema, documentInputSchema, ruleInputSchema } from "@/lib/schemas";

export async function GET(
  request: NextRequest,
  { params }: { params: { resource: string } },
) {
  const session = getRequestSession(request);
  if (!session) {
    return unauthorizedResponse();
  }

  const resource = getMappedResource(params.resource);
  if (!resource) {
    return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  }

  if (params.resource === "analytics") {
    return NextResponse.json({ data: getDashboardAnalytics() });
  }

  return NextResponse.json({ data: listResource(resource) });
}

export async function POST(
  request: NextRequest,
  { params }: { params: { resource: string } },
) {
  const session = getRequestSession(request);
  if (!session) {
    return unauthorizedResponse();
  }

  const resource = getMappedResource(params.resource);
  if (!resource) {
    return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  }

  const body = await request.json();

  if (resource === "applications") {
    const parsed = applicationInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid application payload", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const detail = createApplicationRecord(parsed.data, session);
    return NextResponse.json({ data: detail }, { status: 201 });
  }

  if (resource === "documents") {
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

  if (resource === "rules") {
    const parsed = ruleInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid rule payload", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const rule = createRuleRecord(parsed.data, session);
    return NextResponse.json({ data: rule }, { status: 201 });
  }

  if (resource === "decisions") {
    return NextResponse.json(
      { error: "Use the dedicated /api/decisions endpoint for decision actions." },
      { status: 405 },
    );
  }

  const record = createGenericRecord(resource, body, session);
  return NextResponse.json({ data: record }, { status: 201 });
}
