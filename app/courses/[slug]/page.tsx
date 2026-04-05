import CourseDetailsClient from "./CourseDetailsClient";

export const metadata = {
  title: "Course Details | NextGen IT Academy",
  description: "Comprehensive networking principles and preparation details.",
};

interface CoursePageProps {
  params: Promise<{
    locale?: string;
    slug: string;
    courseId?: string;
  }>;
}

export default async function CoursePage(props: CoursePageProps) {
  // Utilizing the Next.js 19 async params structure
  const { slug, locale, courseId } = await props.params;
  
  // We extract the identifier (slug or courseId) to pass to the client Component.
  const idToPass = courseId || slug;

  return <CourseDetailsClient courseId={idToPass} />;
}
