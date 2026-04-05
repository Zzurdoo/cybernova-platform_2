"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import path from "path";
import { writeFile, mkdir } from "fs/promises";
import { existsSync } from "fs";

export async function createEveLab(formData: FormData) {
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const unlFile = formData.get("unlFile") as File;
  const goldenFolder = formData.get("goldenFolder") as string;

  if (!title) {
    return { error: "Title is required." };
  }

  let unlFilePath = null;

  // File saving logic
  try {
    if (unlFile && unlFile.size > 0) {
      const buffer = Buffer.from(await unlFile.arrayBuffer());
      // Save it into public/uploads for now, or inside services/lab-simulator/labs
      const uploadDir = path.join(process.cwd(), "public", "uploads", "eve-labs");
      
      if (!existsSync(uploadDir)) {
        await mkdir(uploadDir, { recursive: true });
      }

      const fileName = `${Date.now()}-${unlFile.name}`;
      const filePath = path.join(uploadDir, fileName);
      await writeFile(filePath, buffer);

      unlFilePath = `/uploads/eve-labs/${fileName}`;
    }

    await prisma.eveLab.create({
      data: {
        title,
        description,
        goldenFolder,
        unlFilePath,
      },
    });

    revalidatePath("/core-panel/eve-labs");
    return { success: true };
  } catch (error: any) {
    console.error("Error creating EveLab:", error);
    return { error: error.message || "Failed to create lab." };
  }
}
