import { prisma } from "@/lib/prisma";

export async function getAcademyMetrics() {
    // 1. Global KPIs
    const totalStudents = await prisma.user.count({
        where: { role: "STUDENT" },
    });

    const totalEnrollments = await prisma.enrollment.count();

    const totalLessonsCompleted = await prisma.lessonProgress.count({
        where: { isCompleted: true },
    });

    // 2. Course Engagement
    const learningPaths = await prisma.learningPath.findMany({
        include: {
            enrollments: true,
        },
    });

    const courseMetrics = learningPaths
        .map((path) => {
            const totalEnrolled = path.enrollments.length;
            // Consider it completed if the completed flag is true OR progress is 100
            const totalCompleted = path.enrollments.filter(
                (e) => e.completed || e.progress >= 100
            ).length;
            const completionRate =
                totalEnrolled > 0
                    ? Math.round((totalCompleted / totalEnrolled) * 100)
                    : 0;

            return {
                id: path.id,
                title: path.title,
                totalEnrolled,
                totalCompleted,
                completionRate,
            };
        })
        .sort((a, b) => b.totalEnrolled - a.totalEnrolled);

    // 3. Student Leaderboard (Top 10) & Risk Analysis
    const topStudents = await prisma.user.findMany({
        where: { role: "STUDENT" },
        orderBy: { xp: "desc" },
        take: 10,
        select: {
            id: true,
            name: true,
            email: true,
            xp: true,
            longestStreak: true,
            lastStudyDate: true,
        },
    });

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const leaderboard = topStudents.map((student) => {
        // Flag as "At Risk" if they haven't studied in 7 days or never studied at all
        const isAtRisk =
            !student.lastStudyDate || student.lastStudyDate < sevenDaysAgo;

        return {
            ...student,
            isAtRisk,
        };
    });

    return {
        kpis: {
            totalStudents,
            totalEnrollments,
            totalLessonsCompleted,
        },
        courseMetrics,
        leaderboard,
    };
}
