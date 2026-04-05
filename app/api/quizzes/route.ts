import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const revalidate = 3600;

export async function GET() {
  try {
    const quizzes = await prisma.quiz.findMany({
      include: {
        module: {
          select: {
            id: true,
            title: true,
            learningPath: {
              select: {
                title: true,
                slug: true,
              },
            },
          },
        },
        lesson: {
          select: {
            id: true,
            title: true,
            moduleId: true,
            module: {
              select: {
                id: true,
                title: true,
                learningPath: {
                  select: { title: true, slug: true }
                }
              }
            }
          }
        },
        learningPath: {
          select: {
            id: true,
            title: true,
            slug: true,
          }
        },
        _count: {
          select: { questions: true },
        },
      },
    });

    return NextResponse.json(quizzes);
  } catch (error) {
    console.error("Error fetching quizzes:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
