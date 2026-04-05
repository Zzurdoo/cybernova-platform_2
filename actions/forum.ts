"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";

// Zod schemas for forum inputs - strictly validated
const createTopicSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters.").max(200, "Title cannot exceed 200 characters."),
  content: z.string().min(10, "Content must be at least 10 characters.").max(10000, "Content too long."),
  category: z.string().min(1, "Category is required.").max(50),
});

const createReplySchema = z.object({
  content: z.string().min(1, "Reply cannot be empty.").max(5000, "Reply is too long."),
  topicId: z.string().cuid("Invalid topic ID."),
});

export async function createTopic(data: {
  title: string;
  content: string;
  category: string;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  // SECURITY FIX: Validate and sanitize all forum inputs strictly
  const parsed = createTopicSchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  try {
    const topic = await prisma.topic.create({
      data: {
        title: parsed.data.title,
        content: parsed.data.content,
        category: parsed.data.category,
        authorId: session.user.id,
      },
    });

    revalidatePath("/forum");
    return { success: true, topic };
  } catch (error) {
    console.error("Failed to create topic:", error);
    // SECURITY FIX: Never leak internal DB errors
    return { error: "Failed to create topic. Please try again." };
  }
}

export async function getTopics() {
  try {
    const topics = await prisma.topic.findMany({
      include: {
        author: {
          select: { name: true, image: true },
        },
        _count: {
          select: { posts: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 100, // SECURITY FIX: Limit results to prevent DoS data dumps
    });

    return { success: true, topics };
  } catch (error) {
    console.error("Failed to get topics:", error);
    return { error: "Failed to get topics" };
  }
}

export async function getTopic(id: string) {
  // SECURITY FIX: Validate the ID format before hitting DB
  if (!id || typeof id !== "string" || id.length > 50) {
    return { error: "Invalid topic ID." };
  }

  try {
    const topic = await prisma.topic.findUnique({
      where: { id },
      include: {
        author: {
          select: { name: true, image: true },
        },
        posts: {
          include: {
            author: {
              select: { name: true, image: true },
            },
          },
          orderBy: { createdAt: "asc" },
          take: 500, // Cap replies
        },
      },
    });

    if (!topic) return { error: "Topic not found" };
    return { success: true, topic };
  } catch (error) {
    console.error("Failed to get topic:", error);
    return { error: "Failed to get topic" };
  }
}

export async function createReply(data: { content: string; topicId: string }) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Unauthorized" };
  }

  // SECURITY FIX: Validate input schema
  const parsed = createReplySchema.safeParse(data);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  // SECURITY FIX (IDOR): Verify the topic actually exists before inserting reply
  // Without this, an attacker can post to any topicId (including deleted or non-existent ones)
  const topic = await prisma.topic.findUnique({
    where: { id: parsed.data.topicId },
    select: { id: true },
  });

  if (!topic) {
    return { error: "Topic not found or has been deleted." };
  }

  try {
    const post = await prisma.post.create({
      data: {
        content: parsed.data.content,
        topicId: parsed.data.topicId,
        authorId: session.user.id,
      },
    });

    revalidatePath(`/forum/${parsed.data.topicId}`);
    return { success: true, post };
  } catch (error) {
    console.error("Failed to create reply:", error);
    // SECURITY FIX: Generic error, no Prisma internals leaked
    return { error: "Failed to post reply. Please try again." };
  }
}
