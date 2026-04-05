import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import EditCourseForm from "./EditCourseForm";
import ModuleManager from "./ModuleManager";
import { requireRole } from "@/lib/rbac";

export const metadata = {
    title: "Edit Course - NetSec Academy Admin",
};

interface EditCoursePageProps {
    params: {
        id: string;
    };
}

export default async function EditCoursePage({ params }: EditCoursePageProps) {
    // 1. RBAC Check
    await requireRole("isContentAdmin");

    // 2. Fetch target resource + Relational Data (Modules)
    const course = await prisma.learningPath.findUnique({
        where: { id: params.id },
        select: {
            id: true,
            title: true,
            slug: true,
            level: true,
            description: true,
            image: true,
            published: true,
            modules: {
                select: {
                    id: true,
                    title: true,
                    description: true,
                    order: true,
                    lessons: {
                        select: {
                            id: true,
                            title: true,
                            type: true,
                            order: true,
                            content: true,
                            videoUrl: true,
                            labFileUrl: true,
                        },
                        orderBy: { order: "asc" },
                    },
                },
                orderBy: { order: "asc" },
            },
        },
    });

    // 3. Native Next.js 404
    if (!course) {
        notFound();
    }

    // 4. Render Layout
    return (
        <div className="min-h-screen bg-[#0B0F1A]">
            <EditCourseForm initialData={course} />
            <div className="w-full h-px bg-slate-800 my-4" /> {/* Visual separator */}
            <div className="px-6 md:px-8 pb-12">
                <ModuleManager learningPathId={course.id} initialModules={course.modules} />
            </div>
        </div>
    );
}
