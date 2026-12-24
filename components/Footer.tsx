import Link from "next/link";
import { Mail, Phone, Smartphone } from "lucide-react";
import Wordmark from "./Wordmark";
import SocialIcon from "./SocialIcon";
import type { Content } from "@/data/content";
import { site } from "@/data/site";
import { localeHref } from "@/lib/href";
import { getSiteSettings } from "@/lib/directory";

export default async function Footer({ c }: { c: Content }) {
  // The APK link from Site settings → Android app, the same one the app's update check uses;
  // nothing shows until it's set.
  const { android } = await getSiteSettings();
  const heading = "text-[12px] font-bold uppercase tracking-[0.14em] text-marigold-soft/80";
  return (
    <footer className="ripples relative mt-auto overflow-hidden bg-river text-white">
      <div className="container-x relative py-12">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Wordmark locale={c.locale} dark />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/75">{c.footer.blurb}</p>
            {android ? (
              <a
                href={android.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-marigold px-4 py-2 text-sm font-bold text-river shadow-sm hover:bg-marigold-soft"
              >
                <Smartphone className="h-4 w-4" aria-hidden="true" />
                {c.footer.androidApp}
                {android.versionName ? <span className="font-medium">{android.versionName}</span> : null}
              </a>
            ) : null}
          </div>
          <div className="md:col-span-3">
            <h3 className={heading}>{c.footer.explore}</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {[...c.nav, c.cta].map((l) => (
                <li key={l.href}>
                  <a href={localeHref(c.locale, l.href)} className="inline-flex min-h-11 items-center text-white/85 hover:text-marigold-soft">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-4">
            <h3 className={heading}>{c.footer.contact}</h3>
            <ul className="mt-3 space-y-2 text-sm text-white/85">
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-marigold" aria-hidden="true" />
                <a href={site.operator.phoneHref} className="inline-flex min-h-11 items-center hover:text-marigold-soft">{site.operator.phone}</a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-marigold" aria-hidden="true" />
                <a href={`mailto:${site.operator.email}`} className="inline-flex min-h-11 items-center break-all hover:text-marigold-soft">{site.operator.email}</a>
              </li>
              <li className="flex items-center gap-2.5">
                <SocialIcon platform="Telegram" className="h-4 w-4 text-marigold" />
                <a href={site.operator.telegram} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center hover:text-marigold-soft">{site.operator.telegramHandle}</a>
              </li>
            </ul>
          </div>
        </div>
        <p className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-white/10 pt-6 text-xs text-white/55">
          <span>
            © {new Date().getFullYear()} {c.locale === "am" ? site.nameAm : site.nameEn}. {c.footer.rights}
          </span>
          <Link href={localeHref(c.locale, "/privacy")} className="inline-flex min-h-11 items-center font-semibold text-white/75 hover:text-marigold-soft">
            {c.footer.privacy}
          </Link>
          <Link href={localeHref(c.locale, "/terms")} className="inline-flex min-h-11 items-center font-semibold text-white/75 hover:text-marigold-soft">
            {c.footer.terms}
          </Link>
        </p>
      </div>
    </footer>
  );
}
