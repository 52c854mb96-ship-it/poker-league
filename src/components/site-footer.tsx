import Link from "next/link";
import { APP_NAME } from "@/lib/brand";
import { GUIDES, TOOLS } from "@/lib/content";
import { CookieSettingsButton } from "./consent";
import { LogoMark } from "./ui";

const LEGAL = [
  { href: "/about", label: "About" },
  { href: "/local-rules", label: "Rules by country" },
  { href: "/responsible-play", label: "Responsible play" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/cookies", label: "Cookies" },
];

const linkClass = "hover:text-text";

/** `narrow` is the compact footer used inside the signed-in app. */
export function SiteFooter({ narrow = false }: { narrow?: boolean }) {
  if (narrow) {
    return (
      <footer className="mt-auto border-t border-line">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 px-4 py-6 text-[13px] text-faint sm:flex-row sm:items-center sm:justify-between">
          <p>{APP_NAME} keeps score only. It never handles money, bets or payments.</p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/guides" className={linkClass}>
              Guides
            </Link>
            <Link href="/terms" className={linkClass}>
              Terms
            </Link>
            <Link href="/privacy" className={linkClass}>
              Privacy
            </Link>
            <CookieSettingsButton className={linkClass} />
          </nav>
        </div>
      </footer>
    );
  }

  return (
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto grid w-full max-w-5xl gap-10 px-5 py-12 text-[14px] sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" className="flex items-center gap-2.5 font-display text-[18px] text-text">
            <LogoMark />
            {APP_NAME}
          </Link>
          <p className="mt-3 max-w-xs leading-relaxed text-muted">
            A scoreboard for poker nights among friends. It keeps score only and never handles
            money, bets or payments.
          </p>
          <p className="mt-3 text-faint">For adults, 18 and over.</p>
        </div>
        <nav aria-label="Guides" className="flex flex-col gap-2.5 text-muted">
          <Link href="/guides" className="font-semibold text-text">
            Guides
          </Link>
          {GUIDES.map((guide) => (
            <Link key={guide.href} href={guide.href} className={linkClass}>
              {guide.title}
            </Link>
          ))}
        </nav>
        <nav aria-label="Tools" className="flex flex-col gap-2.5 text-muted">
          <Link href="/tools" className="font-semibold text-text">
            Tools
          </Link>
          {TOOLS.map((tool) => (
            <Link key={tool.href} href={tool.href} className={linkClass}>
              {tool.title}
            </Link>
          ))}
        </nav>
        <nav aria-label="About" className="flex flex-col items-start gap-2.5 text-muted">
          <span className="font-semibold text-text">{APP_NAME}</span>
          {LEGAL.map((item) => (
            <Link key={item.href} href={item.href} className={linkClass}>
              {item.label}
            </Link>
          ))}
          <CookieSettingsButton className={linkClass} />
        </nav>
      </div>
    </footer>
  );
}
