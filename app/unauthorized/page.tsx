import Link from "next/link";

export default function UnauthorizedPage() {
    return (
        <div className="min-h-screen bg-[#0B0F1A] flex items-center justify-center p-4">
            <div className="max-w-md w-full text-center">
                {/* Shield icon */}
                <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-red-500/10 border border-red-500/30 mb-6">
                    <svg
                        className="w-12 h-12 text-red-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                        />
                    </svg>
                </div>

                <h1 className="text-3xl font-bold text-white mb-2">Access Denied</h1>
                <p className="text-slate-400 mb-2">
                    You do not have permission to access this resource.
                </p>
                <p className="text-slate-500 text-sm mb-8">
                    This incident has been logged and will be reviewed by the security team.
                </p>

                {/* Incident logged badge */}
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-medium mb-8">
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                    Access attempt logged to AuditLog
                </div>

                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Link
                        href="/dashboard"
                        className="px-6 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-black font-semibold rounded-lg transition-all text-sm"
                    >
                        Go to Dashboard
                    </Link>
                    <Link
                        href="/"
                        className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-lg transition-all text-sm border border-slate-700"
                    >
                        Return to Homepage
                    </Link>
                </div>
            </div>
        </div>
    );
}
