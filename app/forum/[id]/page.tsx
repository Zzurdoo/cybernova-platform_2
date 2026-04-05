import { getTopic } from "@/actions/forum";
import TopicDetailClient from "@/components/forum/TopicDetailClient";
import { notFound } from "next/navigation";

interface TopicPageProps {
  params: {
    id: string;
  };
}

export default async function TopicPage({ params }: TopicPageProps) {
  const { topic, error } = await getTopic(params.id);

  if (error || !topic) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#0B0F1A] pt-32 pb-20">
      <TopicDetailClient topic={topic} />
    </div>
  );
}
