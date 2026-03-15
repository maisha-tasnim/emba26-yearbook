import { NextRequest, NextResponse } from "next/server";
import {
  checkClassPassword,
  makeVoterToken,
  VOTER_COOKIE,
  VOTER_TOKEN_COOKIE,
  COOKIE_MAX_AGE,
} from "@/lib/session";
import { STUDENTS } from "@/lib/data";

// POST /api/auth/enter
// Body: { password, voterName }
// Sets httpOnly cookies and returns success/error
export async function POST(req: NextRequest) {
  const { password, voterName } = await req.json();

  if (!checkClassPassword(password)) {
    return NextResponse.json({ error: "Incorrect class password" }, { status: 401 });
  }

  if (!voterName || !STUDENTS.includes(voterName)) {
    return NextResponse.json({ error: "Please select a valid name" }, { status: 400 });
  }

  const token = makeVoterToken(voterName);

  const res = NextResponse.json({ success: true, voterName });
  res.cookies.set(VOTER_COOKIE, voterName, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: COOKIE_MAX_AGE,
    path: "/",
  });
  res.cookies.set(VOTER_TOKEN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: COOKIE_MAX_AGE,
    path: "/",
  });

  return res;
}
