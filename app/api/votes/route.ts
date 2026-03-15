import { NextRequest, NextResponse } from "next/server";
import { getVoterSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { STUDENTS, CATEGORIES } from "@/lib/data";

// GET /api/votes — get this voter's current votes
export async function GET() {
  const session = getVoterSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const votes = await prisma.vote.findMany({
    where: { voterName: session.voterName },
    orderBy: { categoryName: "asc" },
  });

  return NextResponse.json(votes);
}

// POST /api/votes — cast a vote
// Body: { categoryName, studentName }
export async function POST(req: NextRequest) {
  const session = getVoterSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { categoryName, studentName } = await req.json();

  if (!CATEGORIES.includes(categoryName)) {
    return NextResponse.json({ error: "Invalid category" }, { status: 400 });
  }
  if (!STUDENTS.includes(studentName)) {
    return NextResponse.json({ error: "Invalid student" }, { status: 400 });
  }

  const vote = await prisma.vote.upsert({
    where: {
      voterName_studentName_categoryName: {
        voterName: session.voterName,
        studentName,
        categoryName,
      },
    },
    update: { updatedAt: new Date() },
    create: { voterName: session.voterName, studentName, categoryName },
  });

  return NextResponse.json(vote, { status: 201 });
}

// DELETE /api/votes — remove a vote
// Body: { categoryName, studentName }
export async function DELETE(req: NextRequest) {
  const session = getVoterSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { categoryName, studentName } = await req.json();

  await prisma.vote.deleteMany({
    where: { voterName: session.voterName, categoryName, studentName },
  });

  return NextResponse.json({ success: true });
}
