import { motion } from "framer-motion";
import { Clock, TrendingUp } from "lucide-react";
import Image from "next/image";

interface ArticleCardProps {
  title: string;
  excerpt: string;
  readTime: string;
  category: string;
  date: string;
  image?: string | null;
  slug: string;
}

export default function ArticleCard({
  title,
  excerpt,
  readTime,
  category,
  date,
  image,
}: ArticleCardProps) {
  return (
    <motion.article
      whileHover={{ y: -5 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="bg-[#161E2E]/50 backdrop-blur-md border border-slate-800 rounded-2xl overflow-hidden hover:border-primary/50 transition-colors cursor-pointer group flex flex-col h-full"
    >
      {/* Image */}
      <div className="relative w-full h-48 bg-slate-800">
        {image ? (
          <Image
            src={image}
            alt={title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-500 bg-slate-800">
            <TrendingUp className="w-10 h-10" />
          </div>
        )}
        <div className="absolute top-4 left-4">
          <span className="px-3 py-1 text-xs font-bold rounded-full bg-primary/90 text-[#0B0F1A] shadow-lg backdrop-blur-sm">
            {category}
          </span>
        </div>
      </div>

      <div className="p-6 flex flex-col flex-grow">
        {/* Metadata */}
        <div className="flex items-center gap-3 mb-3 text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>{readTime}</span>
          </div>
          <span>•</span>
          <span>{date}</span>
        </div>

        {/* Title */}
        <h2 className="text-xl font-bold text-white mb-3 group-hover:text-primary transition-colors line-clamp-2">
          {title}
        </h2>

        {/* Excerpt */}
        <p className="text-slate-400 mb-4 line-clamp-3 text-sm flex-grow">
          {excerpt}
        </p>

        {/* Read More */}
        <div className="mt-auto flex items-center gap-2 text-primary font-medium text-sm">
          <span>Read Article</span>
          <TrendingUp className="w-4 h-4" />
        </div>
      </div>
    </motion.article>
  );
}
