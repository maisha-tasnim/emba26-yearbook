import { NextRequest, NextResponse } from "next/server";
import {
  checkAdminPassword,
  makeAdminToken,
  ADMIN_COOKIE,
  COOKIE_MAX_AGE,
} from "@/lib/session";

// POST /api/auth/admin
// Body: { password }
export async function POST(req: NextRequest) {
  const { password } = await req.json();

  if (!checkAdminPassword(password)) {
    return NextResponse.json({ error: "Incorrect admin password" }, { status: 401 });
  }

  const res = NextResponse.json({ success: true });
  res.cookies.set(ADMIN_COOKIE, makeAdminToken(), {
    httpOnly: true,
    sameSite: "lax",
    maxAge: COOKIE_MAX_AGE,
    path: "/",
  });

  return res;
}
