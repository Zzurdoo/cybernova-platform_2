import TopicCard from "../../components/forum/TopicCard";
import TrendingTicker from "../../components/forum/TrendingTicker";
import CreateTopicModal from "../../components/forum/CreateTopicModal";
import {
  Code2,
  Network,
  Database,
  Shield,
  Cloud,
  Terminal,
  MessageSquare,
} from "lucide-react";
import { getTopics } from "@/actions/forum";
import Link from "next/link";
// Actually LanguageContext is client-side. For server components, we might need a different approach or just pass translations.
// For now, I will hardcode EN or try to get lang from cookie if possible, OR just use Client Component wrapper for the text parts.
// But CreateTopicModal is client.
// Let's keep the main page structure but fetch data on server.
// Wait, to use useLanguage, I need a client component.
// I can make a `ForumContent` client component that takes topics as props.
// That allows using `useLanguage`.

export default async function ForumPage() {
  const { topics: dbTopics, error } = await getTopics();

  // We need to fetch translations or use a client component for the layout
  // Let's create a Client Component wrapper for the content
  // BUT strictly, let's keep page.tsx as server and just pass data to a new ForumListClient component?
  // Or just make ForumPage client again but fetch data in useEffect? No, server actions are better.
  // Best approach: "use client" in page.tsx but call server action? No, best is Server Component -> Client Component.

  return (
    <div className="min-h-screen bg-[#0B0F1A] pt-24 pb-20">
      <ForumContent initialTopics={dbTopics || []} />
    </div>
  );
}

// I need to create ForumContent.tsx or just inline it if I switch back to "use client"?
// If I use "use client", I can use useEffect to fetch, OR use valid SWR/React Query.
// But I can also just pass the data from strict server component to client component.
// Let's do the Server -> Client pattern.

import ForumContent from "../../components/forum/ForumContent";
