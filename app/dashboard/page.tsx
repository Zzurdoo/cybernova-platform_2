import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getStudentDashboardData } from "@/lib/data/dashboard";
import DashboardClient from "./DashboardClient";

export const metadata = {
    title: "Student Dashboard | NetSec Academy",
    description: "Track your progress and gamified learning stats.",
};

export default async function StudentDashboardPage() {
    const session = await auth();

    if (!session?.user?.id) {
        redirect("/login");
    }

    const data = await getStudentDashboardData(session.user.id);

    return (
        <DashboardClient
            userName={session.user.name || "Hacker"}
            data={data}
        />
    );
}
