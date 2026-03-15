import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { CATEGORIES } from "@/lib/data";

// GET /api/admin/results — vote tallies per category (admin only)
export async function GET() {
  if (!getAdminSession()) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const allVotes = await prisma.vote.findMany({
    select: { studentName: true, categoryName: true },
  });

  const results = CATEGORIES.map((categoryName) => {
    const catVotes = allVotes.filter((v) => v.categoryName === categoryName);

    const tally: Record<string, { name: string; count: number }> = {};
    for (const vote of catVotes) {
      if (!tally[vote.studentName]) {
        tally[vote.studentName] = { name: vote.studentName, count: 0 };
      }
      tally[vote.studentName].count++;
    }

    const standings = Object.values(tally).sort((a, b) => b.count - a.count);
    return { categoryName, totalVotes: catVotes.length, standings };
  });

  return NextResponse.json(results);
}
