import { getArticle } from "@/actions/blog";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Clock, Calendar, User } from "lucide-react";

interface ArticlePageProps {
  params: {
    slug: string;
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { article, error } = await getArticle(params.slug);

  if (error || !article) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#0B0F1A] pt-32 pb-20">
      <div className="max-w-4xl mx-auto px-6">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Blog</span>
        </Link>

        <div className="mb-8">
          <div className="flex items-center gap-4 text-sm text-slate-400 mb-4">
            <span className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              {new Date(article.createdAt).toLocaleDateString()}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />5 min read
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
            {article.title}
          </h1>

          <div className="flex items-center gap-3 mb-8">
            <div className="relative w-10 h-10 rounded-full overflow-hidden bg-slate-700">
              {article.author.image ? (
                <Image
                  src={article.author.image}
                  alt={article.author.name || "Author"}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400">
                  <User className="w-5 h-5" />
                </div>
              )}
            </div>
            <div>
              <div className="text-white font-medium">
                {article.author.name || "Anonymous"}
              </div>
              <div className="text-xs text-slate-500">Author</div>
            </div>
          </div>
        </div>

        {article.image && (
          <div className="relative w-full aspect-video rounded-2xl overflow-hidden mb-12 border border-slate-700/50">
            <Image
              src={article.image}
              alt={article.title}
              fill
              className="object-cover"
              priority
            />
          </div>
        )}

        <article className="prose prose-invert prose-lg max-w-none prose-headings:text-white prose-p:text-slate-300 prose-a:text-cyan-400 hover:prose-a:text-cyan-300">
          {/* For now rendering simpler content, later Markdown parser */}
          {article.content.split("\n").map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </article>
      </div>
    </main>
  );
}
