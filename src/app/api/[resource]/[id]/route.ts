import { NextRequest, NextResponse } from "next/server";
import { getRequestSession, unauthorizedResponse } from "@/lib/auth";
import { getMappedResource } from "@/lib/resource-map";
import {
  deleteGenericRecord,
  getApplicationDetail,
  getResourceItem,
  updateGenericRecord,
} from "@/lib/platform-store";

export async function GET(
  request: NextRequest,
  { params }: { params: { resource: string; id: string } },
) {
  const session = getRequestSession(request);
  if (!session) {
    return unauthorizedResponse();
  }

  const resource = getMappedResource(params.resource);
  if (!resource) {
    return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  }

  if (resource === "applications") {
    const detail = getApplicationDetail(params.id);
    if (!detail) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({ data: detail });
  }

  const record = getResourceItem(resource, params.id);
  if (!record) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ data: record });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { resource: string; id: string } },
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
  const updated = updateGenericRecord(resource, params.id, body, session);
  if (!updated) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ data: updated });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { resource: string; id: string } },
) {
  const session = getRequestSession(request);
  if (!session) {
    return unauthorizedResponse();
  }

  const resource = getMappedResource(params.resource);
  if (!resource) {
    return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
  }

  const deleted = deleteGenericRecord(resource, params.id, session);
  if (!deleted) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ data: { ok: true } });
}
