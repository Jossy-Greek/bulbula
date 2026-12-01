import { NextResponse } from "next/server";
import { message, readUsage } from "@/lib/neon-usage";
import { notifyAdmin } from "@/lib/notify";

export const dynamic = "force-dynamic";

/**
 * Daily check of Neon's network transfer (vercel.json → crons). Sends a Telegram message when a
 * database is over half its monthly allowance or on pace to run out, and a short "all fine" note
 * on Mondays, so a silent week means the check itself is broken.
 *
 * Only Vercel's cron may call it: Vercel sends `Authorization: Bearer <CRON_SECRET>`.
 * It reads Neon's API, never the database, so it works even when the database is unreachable.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new NextResponse("Not found", { status: 404 });
  const key = process.env.NEON_API_KEY;
  const project = process.env.NEON_PROJECT_ID;
  if (!key || !project) return NextResponse.json({ ok: false, error: "NEON_API_KEY or NEON_PROJECT_ID is not set" }, { status: 500 });
  try {
    const now = new Date();
    const { level, text } = message(await readUsage(key, project), now);
    const monday = now.getUTCDay() === 1;
    if (level !== "ok" || monday) await notifyAdmin(text);
    return NextResponse.json({ ok: true, level, sent: level !== "ok" || monday });
  } catch (e) {
    // The check failing is worth knowing about too (an expired key, an API change).
    await notifyAdmin(`Neon usage check failed: ${(e as Error).message}`);
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 502 });
  }
}
