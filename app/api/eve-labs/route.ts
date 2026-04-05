import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const labs = await prisma.eveLab.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(labs);
  } catch {
    return NextResponse.json([], { status: 200 });
  }
}
