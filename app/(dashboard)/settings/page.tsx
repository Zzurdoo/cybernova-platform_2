import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { DangerZone } from "@/components/settings/DangerZone";
import { ConsentPanel } from "@/components/settings/ConsentPanel";

export default async function SettingsPage() {
    const session = await auth();
    if (!session?.user?.email) redirect("/login");

    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        select: {
            id: true,
            name: true,
            email: true,
            image: true,
            role: true,
            xp: true,
            streak: true,
            badges: true,
            consentGiven: true,
            consentTimestamp: true,
            consentVersion: true,
            marketingOptIn: true,
            createdAt: true,
        },
    });

    if (!user) redirect("/login");

    return (
        <div className="min-h-screen bg-[#0B0F1A] pt-24 pb-20 px-4 md:px-8">
            <div className="max-w-3xl mx-auto space-y-8">

                {/* Page Header */}
                <div>
                    <h1 className="text-3xl font-bold text-white mb-1">Account Settings</h1>
                    <p className="text-slate-400 text-sm">
                        Manage your profile, privacy choices, and account data.
                    </p>
                </div>

                {/* Profile Summary Card */}
                <section className="rounded-2xl bg-[#161E2E] border border-slate-800 p-6">
                    <h2 className="text-lg font-semibold text-white mb-4">Profile</h2>
                    <div className="flex items-center gap-4">
                        {user.image ? (
                            <img src={user.image} alt="Avatar" className="w-16 h-16 rounded-full object-cover border border-slate-700" />
                        ) : (
                            <div className="w-16 h-16 rounded-full bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-2xl font-bold text-cyan-400">
                                {user.name?.charAt(0).toUpperCase() ?? "?"}
                            </div>
                        )}
                        <div>
                            <p className="text-white font-semibold text-lg">{user.name ?? "—"}</p>
                            <p className="text-slate-400 text-sm">{user.email}</p>
                            <span className="inline-block mt-1 text-xs px-2 py-0.5 bg-cyan-500/10 text-cyan-400 rounded-full border border-cyan-500/20">
                                {user.role}
                            </span>
                        </div>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-4">
                        <div className="text-center bg-slate-900/60 rounded-xl py-3 border border-slate-800">
                            <p className="text-2xl font-bold text-cyan-400">{user.xp}</p>
                            <p className="text-xs text-slate-500 mt-0.5">XP</p>
                        </div>
                        <div className="text-center bg-slate-900/60 rounded-xl py-3 border border-slate-800">
                            <p className="text-2xl font-bold text-orange-400">{user.streak}</p>
                            <p className="text-xs text-slate-500 mt-0.5">Streak</p>
                        </div>
                        <div className="text-center bg-slate-900/60 rounded-xl py-3 border border-slate-800">
                            <p className="text-2xl font-bold text-yellow-400">{user.badges}</p>
                            <p className="text-xs text-slate-500 mt-0.5">Badges</p>
                        </div>
                    </div>
                </section>

                {/* Privacy & Consent Section */}
                <section className="rounded-2xl bg-[#161E2E] border border-slate-800 p-6">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
                            <svg className="w-4 h-4 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                    d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
                                />
                            </svg>
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-white">Privacy & Consent</h2>
                            <p className="text-xs text-slate-500">GDPR Article 7 — Your consent record</p>
                        </div>
                    </div>
                    <ConsentPanel
                        consentGiven={user.consentGiven}
                        consentTimestamp={user.consentTimestamp?.toISOString() ?? null}
                        consentVersion={user.consentVersion ?? null}
                        marketingOptIn={user.marketingOptIn}
                    />
                </section>

                {/* Data Rights Info */}
                <section className="rounded-2xl bg-[#161E2E] border border-slate-800 p-6">
                    <h2 className="text-lg font-semibold text-white mb-4">Your Data Rights (GDPR)</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {[
                            { right: "Right of Access (Art. 15)", desc: "Request a copy of your personal data.", action: "Contact support" },
                            { right: "Right to Rectification (Art. 16)", desc: "Correct inaccurate personal data.", action: "Edit profile" },
                            { right: "Right to Erasure (Art. 17)", desc: "Delete your account and anonymize data.", action: "See below" },
                            { right: "Right to Portability (Art. 20)", desc: "Receive your data in a machine-readable format.", action: "Contact support" },
                        ].map(({ right, desc, action }) => (
                            <div key={right} className="bg-slate-900/60 rounded-xl p-4 border border-slate-800">
                                <p className="text-sm font-medium text-slate-200 mb-1">{right}</p>
                                <p className="text-xs text-slate-500 mb-2">{desc}</p>
                                <span className="text-xs text-cyan-400">{action} →</span>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Danger Zone */}
                <DangerZone />

            </div>
        </div>
    );
}
