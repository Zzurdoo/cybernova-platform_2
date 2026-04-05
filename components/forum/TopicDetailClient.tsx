"use client";

import { useLanguage } from "@/context/LanguageContext";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  MessageSquare,
  Clock,
  User as UserIcon,
  Send,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { createReply } from "@/actions/forum";
import { useRouter } from "next/navigation";
import Image from "next/image";

interface Post {
  id: string;
  content: string;
  createdAt: Date;
  author: {
    name: string | null;
    image: string | null;
  };
}

interface Topic {
  id: string;
  title: string;
  content: string;
  category: string;
  createdAt: Date;
  author: {
    name: string | null;
    image: string | null;
  };
  posts: Post[];
}

interface TopicDetailClientProps {
  topic: Topic;
}

export default function TopicDetailClient({ topic }: TopicDetailClientProps) {
  const { t } = useLanguage();
  const router = useRouter();
  const [replyContent, setReplyContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyContent.trim()) return;

    setIsSubmitting(true);
    try {
      await createReply({
        content: replyContent,
        topicId: topic.id,
      });
      setReplyContent("");
      router.refresh();
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6">
      <Link href="/forum">
        <motion.button
          whileHover={{ x: -5 }}
          className="flex items-center gap-2 text-slate-400 hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Forum</span>
        </motion.button>
      </Link>

      {/* Topic Header */}
      <div className="mb-8 p-8 rounded-2xl bg-[#161E2E]/50 border border-slate-700/50 backdrop-blur-sm">
        <div className="flex items-center gap-3 mb-4">
          <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider border border-primary/20">
            {topic.category}
          </span>
          <span className="text-slate-500 text-sm flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {new Date(topic.createdAt).toLocaleDateString()}
          </span>
        </div>

        <h1 className="text-3xl font-bold text-white mb-6">{topic.title}</h1>

        <div className="prose prose-invert max-w-none text-slate-300 mb-8 leading-relaxed">
          {topic.content}
        </div>

        <div className="flex items-center gap-3 pt-6 border-t border-slate-700/50">
          <div className="relative w-10 h-10 rounded-full overflow-hidden bg-slate-700 border border-slate-600">
            {topic.author.image ? (
              <Image
                src={topic.author.image}
                alt={topic.author.name || "User"}
                fill
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400">
                <UserIcon className="w-5 h-5" />
              </div>
            )}
          </div>
          <div>
            <div className="text-white font-medium">
              {topic.author.name || "Anonymous"}
            </div>
            <div className="text-xs text-slate-500">Author</div>
          </div>
        </div>
      </div>

      {/* Replies */}
      <div className="space-y-6 mb-12">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-primary" />
          {topic.posts.length} Replies
        </h3>

        {topic.posts.map((post) => (
          <motion.div
            key={post.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 rounded-xl bg-[#0B0F1A] border border-slate-800"
          >
            <div className="flex items-start gap-4">
              <div className="relative w-10 h-10 rounded-full overflow-hidden bg-slate-800 border border-slate-700 flex-shrink-0">
                {post.author.image ? (
                  <Image
                    src={post.author.image}
                    alt={post.author.name || "User"}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-500">
                    <UserIcon className="w-5 h-5" />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white font-medium">
                    {post.author.name || "Anonymous"}
                  </span>
                  <span className="text-xs text-slate-500">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-slate-300 leading-relaxed">{post.content}</p>
              </div>
            </div>
          </motion.div>
        ))}

        {topic.posts.length === 0 && (
          <div className="text-center py-12 border border-slate-800 border-dashed rounded-xl">
            <p className="text-slate-500">
              No replies yet. Be the first to reply!
            </p>
          </div>
        )}
      </div>

      {/* Reply Form */}
      <div className="sticky bottom-6 z-10">
        <form onSubmit={handleReply} className="relative">
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F1A] via-[#0B0F1A] to-transparent -z-10 h-[150%] -top-[50%]" />
          <div className="relative p-2 rounded-2xl bg-[#161E2E] border border-primary/20 shadow-2xl shadow-primary/10">
            <textarea
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              placeholder="Write a reply..."
              className="w-full bg-transparent text-white p-4 focus:outline-none min-h-[80px] resize-none"
              required
            />
            <div className="flex justify-end p-2">
              <button
                type="submit"
                disabled={isSubmitting || !replyContent.trim()}
                className="bg-primary text-[#0B0F1A] px-6 py-2 rounded-xl font-bold hover:bg-cyan-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                Reply
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
