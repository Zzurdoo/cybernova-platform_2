import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import CourseSidebar from "@/components/courses/CourseSidebar";
import { auth } from "@/auth";

export const metadata = {
    title: "Course Player - NetSec Academy",
};

interface CoursePlayerLayoutProps {
    params: Promise<{
        slug: string;
    }>;
    children: React.ReactNode;
}

export default async function CoursePlayerLayout(props: CoursePlayerLayoutProps) {
    const { children } = props;

    return (
        <div className="min-h-screen bg-[#0B0F1A]">
            {children}
        </div>
    );
}
