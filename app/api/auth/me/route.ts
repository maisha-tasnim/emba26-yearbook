import { NextResponse } from "next/server";
import { getVoterSession, getAdminSession } from "@/lib/session";

// GET /api/auth/me — returns current session info for client pages
export async function GET() {
  const admin = getAdminSession();
  if (admin) return NextResponse.json({ isAdmin: true });

  const voter = getVoterSession();
  if (voter) return NextResponse.json({ voterName: voter.voterName });

  return NextResponse.json({ authenticated: false }, { status: 401 });
}
