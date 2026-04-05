"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import ArticleCard from "@/components/blog/ArticleCard";

// Shape mirrors what Prisma returns from getArticles()
interface Article {
  id: string;
  slug: string;
  title: string;
  content: string;
  createdAt: Date | string;
  image?: string | null;
}

interface BlogPageClientProps {
  articles: Article[];
}

export default function BlogPageClient({ articles }: BlogPageClientProps) {
  const { t } = useLanguage();

  return (
    <main className="min-h-screen bg-[#0B0F1A] pt-32 pb-20">
      <div className="container mx-auto px-6 max-w-7xl">
        {/* Header — fully translated */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 mb-3">
            {t.blog.title}
          </h1>
          <p className="text-slate-400">{t.blog.subtitle}</p>
        </div>

        {articles && articles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {articles.map((article) => (
              <Link key={article.id} href={`/blog/${article.slug}`}>
                <ArticleCard
                  title={article.title}
                  excerpt={article.content.substring(0, 150) + "..."}
                  category="Tech"
                  date={new Date(article.createdAt).toLocaleDateString()}
                  readTime="5 min read"
                  image={article.image || "/blog-placeholder.jpg"}
                  slug={article.slug}
                />
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-[#161E2E]/30 rounded-3xl border border-slate-800 border-dashed">
            {/* "No articles" message — translated */}
            <p className="text-slate-400">
              {t.blog.noArticles}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
