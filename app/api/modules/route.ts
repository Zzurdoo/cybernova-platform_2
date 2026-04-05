import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const revalidate = 3600;

export async function GET() {
  try {
    const modules = await prisma.module.findMany({
      include: {
        learningPath: true, // User called it 'course', but schema uses 'learningPath'
      },
      orderBy: {
        createdAt: "desc", // Or order them by some logic if needed
      },
    });

    return NextResponse.json(modules);
  } catch (error) {
    console.error("Error fetching modules:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
