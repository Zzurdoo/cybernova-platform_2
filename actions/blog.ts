"use server";

import { prisma } from "@/lib/prisma";

export async function getArticles() {
  try {
    const articles = await prisma.article.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
      include: {
        author: {
          select: { name: true, image: true },
        },
      },
    });

    return { success: true, articles };
  } catch (error) {
    console.error("Failed to get articles:", error);
    return { error: "Failed to get articles" };
  }
}

export async function getArticle(slug: string) {
  try {
    const article = await prisma.article.findUnique({
      where: { slug },
      include: {
        author: {
          select: { name: true, image: true },
        },
      },
    });

    if (!article) return { error: "Article not found" };
    return { success: true, article };
  } catch (error) {
    console.error("Failed to get article:", error);
    return { error: "Failed to get article" };
  }
}
