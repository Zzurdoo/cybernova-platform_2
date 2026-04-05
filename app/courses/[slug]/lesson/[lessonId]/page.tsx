import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import MarkCompleteButton from "@/components/courses/MarkCompleteButton";
import { Terminal, Download, FileText, Video, Network } from "lucide-react";
import { auth } from "@/auth";
import QuizPlayer from "@/components/courses/QuizPlayer";
import DOMPurify from "isomorphic-dompurify";

export const metadata = {
    title: "Lesson Player - NetSec Academy",
};

interface LessonPageProps {
    params: Promise<{
        slug: string;
        lessonId: string;
    }>;
}

export default async function LessonPage(props: LessonPageProps) {
    const params = await props.params;

    const lesson = await prisma.lesson.findUnique({
        where: { id: params.lessonId },
    });

    if (!lesson) {
        notFound();
    }

    let quizQuestions: any[] = [];
    if (lesson.type === "QUIZ") {
        quizQuestions = await prisma.question.findMany({
            where: { lessonId: lesson.id },
            select: {
                id: true,
                text: true,
                points: true,
                answers: {
                    select: {
                        id: true,
                        text: true,
                    }
                    // notice isCorrect and explanation are intentionally completely excluded from the server payload
                }
            },
            orderBy: { createdAt: "asc" } // Or a specific order field if we had one
        });
    }

    const session = await auth();
    let initialCompletedState = false;

    if (session?.user?.id) {
        const progress = await prisma.lessonProgress.findUnique({
            where: {
                userId_lessonId: {
                    userId: session.user.id,
                    lessonId: lesson.id,
                },
            },
        });
        initialCompletedState = progress?.isCompleted ?? false;
    }

    return (
        <div className="w-full max-w-none py-8 px-4 md:px-8 lg:py-12">

            {/* Header */}
            <header className="mb-8">
                <div className="flex items-center gap-3 mb-4">
                    <span className="px-3 py-1 bg-slate-800 text-cyan-400 text-xs font-bold rounded-full tracking-wider uppercase border border-slate-700 font-mono flex items-center gap-2">
                        {lesson.type === 'VIDEO' && <Video className="w-3.5 h-3.5" />}
                        {lesson.type === 'LAB' && <Terminal className="w-3.5 h-3.5" />}
                        {lesson.type === 'TEXT' && <FileText className="w-3.5 h-3.5" />}
                        {lesson.type}
                    </span>
                    <span className="text-sm font-semibold text-slate-500">
                        {lesson.xp} XP
                    </span>
                </div>
                <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
                    {lesson.title}
                </h1>
            </header>

            {/* Polymorphic Content Rendering */}
            <div className="bg-[#0B0F1A] pb-12 overflow-hidden">

                {lesson.type === "VIDEO" && (
                    <div className="mb-10 rounded-2xl overflow-hidden border border-slate-700 bg-black aspect-video relative shadow-2xl">
                        {/* Note: If dealing with YouTube/Vimeo, videoUrl needs to be an embed URL. 
                            If it's a direct mp4, native <video> works perfectly. */}
                        {lesson.videoUrl ? (
                            <iframe
                                src={lesson.videoUrl.replace("watch?v=", "embed/")}
                                className="absolute inset-0 w-full h-full"
                                allowFullScreen
                            />
                        ) : (
                            <div className="absolute inset-0 flex items-center justify-center text-slate-500">
                                Video URL is missing.
                            </div>
                        )}
                    </div>
                )}

                {(lesson.type === "TEXT" || lesson.type === "LAB") && (
                    <article
                        className="w-full max-w-full min-w-0 overflow-hidden break-words prose prose-invert prose-pre:overflow-x-auto mb-10"
                        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(lesson.content || "", { 
                            ADD_TAGS: ['iframe', 'img'], 
                            ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'scrolling', 'src', 'style', 'width', 'height', 'class'], 
                            ALLOWED_CSS_PROPS: ['float', 'display', 'margin', 'margin-left', 'margin-right', 'margin-top', 'margin-bottom', 'width', 'height', 'color', 'background-color', 'text-align'],
                            ALLOW_DATA_ATTR: true,
                            ADD_DATA_URI_TAGS: ['img', 'iframe'] 
                        } as any) }}
                    />
                )}

                {lesson.type === "LAB" && (lesson as any).labFileUrl && (
                    <div className="mb-10 p-6 bg-gradient-to-br from-slate-900 to-[#161E2E] rounded-2xl border border-cyan-500/30 relative overflow-hidden group">
                        {/* Background glow effect */}
                        <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-500 to-blue-500 opacity-10 group-hover:opacity-20 transition-opacity blur"></div>

                        <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
                            <div>
                                <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                                    <Terminal className="text-cyan-400 w-5 h-5" />
                                    Topology Download
                                </h3>
                                <p className="text-sm text-slate-400">
                                    Download the lab topology file (.unl or .pkt) to practice locally in EVE-NG, PNETLab, or Cisco Packet Tracer.
                                </p>
                            </div>

                            <a
                                href={(lesson as any).labFileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-shrink-0 flex items-center gap-3 px-6 py-3 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 font-bold rounded-xl border border-cyan-500/50 transition-all cursor-pointer"
                            >
                                <Download className="w-5 h-5" />
                                <span>Download Lab</span>
                            </a>
                        </div>
                    </div>
                )}

                {lesson.type === "QUIZ" && quizQuestions.length > 0 && (
                    <QuizPlayer
                        lessonId={lesson.id}
                        courseSlug={params.slug}
                        questions={quizQuestions}
                    />
                )}

                {lesson.type === "QUIZ" && quizQuestions.length === 0 && (
                    <div className="flex items-center justify-center p-12 bg-slate-800/20 border border-slate-700/50 rounded-2xl text-slate-400">
                        This quiz currently has no questions.
                    </div>
                )}

            </div>

            {/* Completion Tracking */}
            <div className="mt-12 pt-8 border-t border-slate-800">
                <MarkCompleteButton lessonId={lesson.id} courseSlug={params.slug} initialCompletedState={initialCompletedState} />
            </div>

        </div>
    );
}
