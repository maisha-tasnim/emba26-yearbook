import { NextResponse } from "next/server";
import { getVoterSession, getAdminSession } from "@/lib/session";
import { CATEGORIES } from "@/lib/data";

export async function GET() {
  const voter = getVoterSession();
  const admin = getAdminSession();
  if (!voter && !admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json(CATEGORIES);
}
