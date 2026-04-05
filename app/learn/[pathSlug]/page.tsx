import PathDetailClient from "./PathDetailClient";

export const metadata = {
  title: "Course Path Details | NextGen IT Academy",
  description: "Comprehensive learning path details and curriculum.",
};

interface PathPageProps {
  params: Promise<{
    pathSlug: string;
    locale?: string;
  }>;
}

export default async function PathDetailPage(props: PathPageProps) {
  // Using Next.js 19 async params architecture as requested
  const { pathSlug } = await props.params;

  return <PathDetailClient pathSlug={pathSlug} />;
}
