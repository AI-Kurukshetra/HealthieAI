import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextRequest, NextResponse } from "next/server";
import { SessionUser } from "@/lib/types";

const SESSION_COOKIE = "riskops_demo_session";

const demoUsers: Record<SessionUser["role"], SessionUser> = {
  underwriter: {
    id: "uw-001",
    name: "Maya Chen",
    role: "underwriter",
    teamId: "team-property",
    email: "maya.chen@helix-demo.io",
    title: "Senior Underwriter",
  },
  executive: {
    id: "exec-001",
    name: "Jordan Watts",
    role: "executive",
    teamId: "team-exec",
    email: "jordan.watts@helix-demo.io",
    title: "Portfolio Executive",
  },
  admin: {
    id: "admin-001",
    name: "Nina Rao",
    role: "admin",
    teamId: "team-ops",
    email: "nina.rao@helix-demo.io",
    title: "RiskOps Administrator",
  },
};

function encodeSession(session: SessionUser) {
  return Buffer.from(JSON.stringify(session)).toString("base64url");
}

function decodeSession(raw?: string | null) {
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(Buffer.from(raw, "base64url").toString()) as SessionUser;
  } catch {
    return null;
  }
}

export function getDemoUser(role: SessionUser["role"] = "underwriter") {
  return demoUsers[role];
}

export function getServerSession() {
  return decodeSession(cookies().get(SESSION_COOKIE)?.value);
}

export function requireServerSession() {
  const session = getServerSession();

  if (!session) {
    redirect("/");
  }

  return session;
}

export function getRequestSession(request: NextRequest) {
  const authHeader = request.headers.get("authorization");

  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.replace("Bearer ", "");
    const role = token.replace("demo-", "") as SessionUser["role"];
    if (role in demoUsers) {
      return demoUsers[role];
    }
  }

  return decodeSession(request.cookies.get(SESSION_COOKIE)?.value);
}

export function unauthorizedResponse() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export function createSessionResponse(role: SessionUser["role"]) {
  const session = getDemoUser(role);
  const response = NextResponse.json({ data: session });

  response.cookies.set(SESSION_COOKIE, encodeSession(session), {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    maxAge: 60 * 60 * 8,
  });

  return response;
}

export function clearSessionResponse() {
  const response = NextResponse.json({ data: { ok: true } });
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
