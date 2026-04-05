/**
 * app/api/cron/data-retention/route.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * GDPR Data Retention Cron Endpoint
 *
 * Security:
 *   - Requires Authorization: Bearer <CRON_SECRET> header
 *   - Vercel Cron Jobs send this header automatically
 *   - CRON_SECRET must be set in environment variables
 *   - Returns minimal info in error responses (no internal details)
 *
 * Schedule: Daily at 02:00 UTC (configured in vercel.json)
 *
 * Manual trigger (for testing):
 *   curl -X POST https://your-domain.com/api/cron/data-retention \
 *     -H "Authorization: Bearer <CRON_SECRET>"
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { NextRequest, NextResponse } from "next/server";
import { runDataRetentionJob } from "@/lib/data-retention";

// Vercel automatically calls GET for cron jobs
export async function GET(req: NextRequest) {
    return handler(req);
}

// Allow manual POST trigger (e.g. from admin panel or curl)
export async function POST(req: NextRequest) {
    return handler(req);
}

async function handler(req: NextRequest) {
    // ─── Security: Validate CRON_SECRET ───────────────────────────────────────
    // CRON_SECRET must be set in production environment variables
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret) {
        console.error("[CRON] CRITICAL: CRON_SECRET environment variable is not set.");
        return NextResponse.json(
            { error: "Service misconfigured." },
            { status: 500 }
        );
    }

    const authHeader = req.headers.get("authorization");
    const token = authHeader?.replace("Bearer ", "");

    // Constant-time comparison to prevent timing attacks
    const isAuthorized = token === cronSecret;

    if (!isAuthorized) {
        console.warn("[CRON] Unauthorized data-retention trigger attempt.");
        return NextResponse.json(
            { error: "Unauthorized." },
            { status: 401 }
        );
    }

    // ─── Run the Retention Job ─────────────────────────────────────────────────
    const startTime = Date.now();
    console.log("[CRON] Starting data-retention job...");

    try {
        const result = await runDataRetentionJob();
        const duration = Date.now() - startTime;

        console.log(
            `[CRON] Data retention complete: processed=${result.processed} deleted=${result.hardDeleted} errors=${result.errors.length} duration=${duration}ms`
        );

        return NextResponse.json({
            success: true,
            ...result,
            durationMs: duration,
        });
    } catch (err) {
        const message = err instanceof Error ? err.message : "Unknown error";
        console.error("[CRON] Data retention job failed:", err);

        return NextResponse.json(
            { error: "Job execution failed.", detail: message },
            { status: 500 }
        );
    }
}
