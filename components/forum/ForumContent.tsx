"use client";

import { useLanguage } from "@/context/LanguageContext";
import TopicCard from "./TopicCard";
import TrendingTicker from "./TrendingTicker";
import CreateTopicModal from "./CreateTopicModal";
import Link from "next/link";
import {
  Code2,
  Network,
  Database,
  Shield,
  Cloud,
  Terminal,
  MessageSquare,
} from "lucide-react";

interface ForumContentProps {
  initialTopics: any[];
}

export default function ForumContent({ initialTopics }: ForumContentProps) {
  const { t } = useLanguage();

  const getIcon = (category: string) => {
    switch (category) {
      case "Programming":
        return <Code2 className="w-5 h-5" />;
      case "Networking":
        return <Network className="w-5 h-5" />;
      case "Database":
        return <Database className="w-5 h-5" />;
      case "Security":
        return <Shield className="w-5 h-5" />;
      case "Cloud":
        return <Cloud className="w-5 h-5" />;
      case "DevOps":
        return <Terminal className="w-5 h-5" />;
      default:
        return <MessageSquare className="w-5 h-5" />;
    }
  };

  return (
    <>
      {/* Trending Ticker */}
      <div className="mb-8">
        <TrendingTicker />
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 mb-3">
              {t.forum.title}
            </h1>
            <p className="text-slate-400 max-w-xl">{t.forum.subtitle}</p>
          </div>
          <CreateTopicModal />
        </div>

        {/* Topics Grid */}
        {initialTopics.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {initialTopics.map((topic, index) => (
              <Link
                key={topic.id}
                href={`/forum/${topic.id}`}
                className="contents"
              >
                <TopicCard
                  title={topic.title}
                  category={topic.category}
                  icon={getIcon(topic.category)}
                  // Make sure db selection includes _count or we handle it
                  participants={topic.author?.name ? 1 : 0}
                  replies={topic._count?.posts || 0}
                  size="medium" // We can randomize this for effect if we want
                />
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-[#161E2E]/30 rounded-3xl border border-slate-800 border-dashed">
            <MessageSquare className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-white mb-2">
              {t.forum.emptyTitle}
            </h3>
            <p className="text-slate-400 mb-8">
              {t.forum.emptyDescription}
            </p>
          </div>
        )}
      </div>
    </>
  );
}
