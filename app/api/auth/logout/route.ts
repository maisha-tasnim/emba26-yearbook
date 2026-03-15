import { NextResponse } from "next/server";
import { VOTER_COOKIE, VOTER_TOKEN_COOKIE, ADMIN_COOKIE } from "@/lib/session";

export async function POST() {
  const res = NextResponse.json({ success: true });
  res.cookies.delete(VOTER_COOKIE);
  res.cookies.delete(VOTER_TOKEN_COOKIE);
  res.cookies.delete(ADMIN_COOKIE);
  return res;
}
