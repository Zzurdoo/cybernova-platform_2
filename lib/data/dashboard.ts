import { prisma } from "@/lib/prisma";

export async function updateUserStreak(userId: string) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { currentStreak: true, longestStreak: true, lastStudyDate: true }
    });

    if (!user) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastStudy = user.lastStudyDate ? new Date(user.lastStudyDate) : null;
    if (lastStudy) lastStudy.setHours(0, 0, 0, 0);

    let { currentStreak, longestStreak } = user;

    if (!lastStudy) {
        currentStreak = 1;
    } else {
        const diffTime = today.getTime() - lastStudy.getTime();
        const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
            currentStreak += 1;
        } else if (diffDays > 1) {
            currentStreak = 1;
        }
    }

    if (currentStreak > longestStreak) {
        longestStreak = currentStreak;
    }

    return prisma.user.update({
        where: { id: userId },
        data: {
            currentStreak,
            longestStreak,
            lastStudyDate: new Date(),
        }
    });
}

export async function getStudentDashboardData(userId: string) {
    // Gracefully update the streak
    await updateUserStreak(userId);

    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: {
            enrollments: {
                include: {
                    learningPath: {
                        include: {
                            modules: {
                                include: {
                                    lessons: {
                                        select: { id: true, xp: true, order: true }
                                    }
                                }
                            }
                        }
                    }
                }
            },
            progress: {
                where: { isCompleted: true },
                select: { lessonId: true }
            }
        }
    });

    if (!user) throw new Error("User not found");

    const completedLessonIds = new Set(user.progress.map(p => p.lessonId));

    const enrolledCourses = user.enrollments.map(enrollment => {
        const currentCourseSlug = enrollment.learningPath.slug;
        const currentCourseTitle = enrollment.learningPath.title;

        let totalLessonsInCourse = 0;
        let completedLessonsInCourse = 0;
        let nextUncompletedLessonId: string | null = null;
        let nextUncompletedModuleId: string | null = null;

        const sortedModules = [...enrollment.learningPath.modules].sort((a, b) => a.order - b.order);

        sortedModules.forEach(module => {
            const sortedLessons = [...module.lessons].sort((a, b) => a.order - b.order);
            sortedLessons.forEach(lesson => {
                totalLessonsInCourse++;
                if (completedLessonIds.has(lesson.id)) {
                    completedLessonsInCourse++;
                } else if (!nextUncompletedLessonId) {
                    nextUncompletedLessonId = lesson.id;
                    nextUncompletedModuleId = module.id;
                }
            });
        });

        const completionPercentage = totalLessonsInCourse === 0
            ? 0
            : Math.round((completedLessonsInCourse / totalLessonsInCourse) * 100);

        // Standardize on the new Course Player route (/learn)
        // Strictly use the slug from the specific enrollment being mapped
        const nextLessonUrl = nextUncompletedLessonId && nextUncompletedModuleId
            ? `/learn/${currentCourseSlug}/${nextUncompletedModuleId}/${nextUncompletedLessonId}`
            : `/learn/${currentCourseSlug}`;

        return {
            id: enrollment.learningPath.id,
            title: currentCourseTitle,
            slug: currentCourseSlug,
            completionPercentage,
            totalLessons: totalLessonsInCourse,
            completedLessons: completedLessonsInCourse,
            nextLessonUrl
        };
    });

    return {
        currentStreak: user.currentStreak,
        longestStreak: user.longestStreak,
        // Read User.xp directly — this is atomically maintained by awardXp()
        // The old approach recalculated from enrolled lessons only, returning 0
        // when no enrollments existed even though XP had been correctly awarded.
        totalXP: user.xp,
        totalCompletedLessons: completedLessonIds.size,
        enrolledCourses
    };
}
