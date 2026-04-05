import { getArticles } from "@/actions/blog";
import BlogPageClient from "./BlogPageClient";

// ISR: re-generate this page at most every hour
export const revalidate = 3600;

// Server Component — only responsible for data fetching.
// All translated UI lives in BlogPageClient (Client Component).
export default async function BlogPage() {
  const { articles } = await getArticles();

  // Serialise dates so they can safely cross the server→client boundary
  const serialisedArticles = (articles ?? []).map((a) => ({
    ...a,
    createdAt: a.createdAt instanceof Date ? a.createdAt.toISOString() : a.createdAt,
  }));

  return <BlogPageClient articles={serialisedArticles} />;
}

