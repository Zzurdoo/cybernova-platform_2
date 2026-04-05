"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { cn } from "@/lib/utils";

interface LeaderboardTabsProps {
    activeTab: "monthly" | "all-time";
}

export default function LeaderboardTabs({ activeTab }: LeaderboardTabsProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();

    const navigate = (tab: "monthly" | "all-time") => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("tab", tab);
        startTransition(() => {
            router.push(`${pathname}?${params.toString()}`);
        });
    };

    const tabs = [
        { id: "monthly" as const, label: "🗓️ Monthly", subtitle: "This month's top performers" },
        { id: "all-time" as const, label: "🏆 All-Time", subtitle: "All-time XP champions" },
    ];

    return (
        <div className="flex items-start gap-2 p-1 bg-gray-100 rounded-xl border border-gray-200 shrink-0">
            {tabs.map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => navigate(tab.id)}
                    disabled={isPending}
                    className={cn(
                        "relative flex flex-col items-center px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 disabled:opacity-60 select-none",
                        activeTab === tab.id
                            ? "bg-white text-gray-900 shadow-sm border border-gray-200"
                            : "text-gray-500 hover:text-gray-700 hover:bg-white/50"
                    )}
                >
                    {tab.label}
                    {isPending && activeTab !== tab.id && (
                        <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                    )}
                </button>
            ))}
        </div>
    );
}
