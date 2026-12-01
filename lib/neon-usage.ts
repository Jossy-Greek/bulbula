/**
 * How much of Neon's free monthly allowance each database has used, and whether to warn about it.
 *
 * The free plan meters NETWORK TRANSFER (bytes leaving the database): 5 GB a month per project. In
 * November 2026 this site used it up and the admin, the forms and every deploy failed until the 1st
 * (see README → Database usage alert). This reads the figures from Neon's API once a day so the
 * warning comes at 50%, not at 100%.
 *
 * No database access and no imports from the app: the route, and a quick run from the shell, use it.
 */

const API = "https://console.neon.tech/api/v2";
/** Free plan: 5 GB of transfer per project a month (NEON_TRANSFER_LIMIT_GB overrides it). */
const limitBytes = () => (Number(process.env.NEON_TRANSFER_LIMIT_GB) || 5) * 1024 ** 3;

export type ProjectUsage = { name: string; transferBytes: number; periodStart: Date; periodEnd: Date };
export type Level = "ok" | "watch" | "high";
export type Verdict = { name: string; percent: number; projectedPercent: number | null; level: Level };

/**
 * ok below half; watch from 50%, or when the month's pace would pass the allowance before the reset;
 * high from 80%. The pace is judged only after three days and 10% used: early in the month one busy
 * day would otherwise look like a disaster.
 */
export function judge(u: ProjectUsage, now: Date, limit = limitBytes()): Verdict {
  const percent = (u.transferBytes / limit) * 100;
  const total = u.periodEnd.getTime() - u.periodStart.getTime();
  const elapsed = Math.min(total, Math.max(0, now.getTime() - u.periodStart.getTime()));
  const days = elapsed / 86_400_000;
  const projectedPercent = days >= 3 && total > 0 ? (percent * total) / elapsed : null;
  const level: Level = percent >= 80 ? "high" : percent >= 50 || (projectedPercent !== null && percent >= 10 && projectedPercent >= 100) ? "watch" : "ok";
  return { name: u.name, percent, projectedPercent, level };
}

const size = (bytes: number) => (bytes >= 1024 ** 3 ? `${(bytes / 1024 ** 3).toFixed(2)} GB` : `${(bytes / 1024 ** 2).toFixed(1)} MB`);

/** The Telegram text: one line per database, the worst first, then what to do when one needs attention. */
export function message(usages: ProjectUsage[], now: Date, limit = limitBytes()) {
  const rows = usages.map((u) => ({ u, v: judge(u, now, limit) })).sort((a, b) => b.v.percent - a.v.percent);
  const worst: Level = rows.some((r) => r.v.level === "high") ? "high" : rows.some((r) => r.v.level === "watch") ? "watch" : "ok";
  const mark = { ok: "✅", watch: "⚠️", high: "🚨" } as const;
  const reset = usages[0]?.periodEnd.toISOString().slice(0, 10) ?? "";
  const lines = rows.map(({ u, v }) => {
    const pace = v.projectedPercent !== null && v.level !== "ok" ? `, on pace for ${Math.round(v.projectedPercent)}% by the reset` : "";
    return `${mark[v.level]} ${u.name}: ${size(u.transferBytes)} of ${size(limit)} (${v.percent < 0.1 ? "under 0.1" : v.percent < 1 ? v.percent.toFixed(1) : Math.round(v.percent)}%)${pace}`;
  });
  const head = { ok: "Neon database transfer: all fine", watch: "Neon database transfer: getting high", high: "Neon database transfer: nearly used up" }[worst];
  const advice =
    worst === "ok"
      ? ""
      : "\n\nAt 100% that database stops answering until the reset: the admin, the forms and deploys fail. Don't deploy that site once it is close, and find what is reading so much (crawlers, a page that reads a whole collection, a preview build).";
  return { level: worst, text: `${head}\n${lines.join("\n")}\nResets ${reset}.${advice}` };
}

/** Every project in the account that owns NEON_PROJECT_ID, with its transfer for the current month. */
export async function readUsage(apiKey: string, projectId: string): Promise<ProjectUsage[]> {
  const get = async (path: string) => {
    const res = await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${apiKey}`, Accept: "application/json" }, signal: AbortSignal.timeout(8000), cache: "no-store" });
    if (!res.ok) throw new Error(`Neon API ${path.split("?")[0]} answered ${res.status}`);
    return res.json();
  };
  type Project = { id: string; name: string; org_id?: string; data_transfer_bytes?: number; consumption_period_start?: string; consumption_period_end?: string };
  const own = ((await get(`/projects/${projectId}`)) as { project: Project }).project;
  // The list has no usage figures; each project's own record does.
  const list = own.org_id ? ((await get(`/projects?limit=100&org_id=${own.org_id}`)) as { projects: Project[] }).projects : [own];
  const details = await Promise.all(list.map((p) => (p.id === own.id ? own : get(`/projects/${p.id}`).then((d) => (d as { project: Project }).project))));
  return details.map((p) => ({
    name: p.name,
    transferBytes: p.data_transfer_bytes ?? 0,
    periodStart: new Date(p.consumption_period_start ?? Date.now()),
    periodEnd: new Date(p.consumption_period_end ?? Date.now()),
  }));
}
