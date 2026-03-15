import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

// GET /api/admin/votes — all votes grouped by voter name (admin only)
export async function GET() {
  if (!getAdminSession()) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Get all distinct voter names
  const allVotes = await prisma.vote.findMany({
    orderBy: [{ voterName: "asc" }, { categoryName: "asc" }],
  });

  // Group by voterName
  const byVoter: Record<string, typeof allVotes> = {};
  for (const vote of allVotes) {
    if (!byVoter[vote.voterName]) byVoter[vote.voterName] = [];
    byVoter[vote.voterName].push(vote);
  }

  const voters = Object.entries(byVoter).map(([voterName, votes]) => ({
    voterName,
    votes,
  }));

  return NextResponse.json(voters);
}
