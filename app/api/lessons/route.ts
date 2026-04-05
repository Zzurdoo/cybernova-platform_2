import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const lessons = await prisma.lesson.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        module: {
          select: {
            title: true,
            learningPath: { select: { title: true, slug: true } },
          },
        },
      },
    });
    return NextResponse.json(lessons);
  } catch {
    return NextResponse.json([], { status: 200 });
  }
}
