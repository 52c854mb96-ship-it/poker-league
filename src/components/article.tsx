import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { APP_NAME } from "@/lib/brand";
import { cn } from "@/lib/cn";
import type { ContentEntry } from "@/lib/content";
import { formatDate } from "@/lib/dates";
import { Card, LinkButton } from "./ui";

const proseClass =
  "flex flex-col gap-4 text-[16px] leading-[1.7] text-text/80 " +
  "[&_h2]:mt-6 [&_h2]:font-display [&_h2]:text-[24px] [&_h2]:leading-tight [&_h2]:text-text " +
  "[&_h3]:mt-2 [&_h3]:text-[17px] [&_h3]:font-semibold [&_h3]:text-text " +
  "[&_strong]:font-semibold [&_strong]:text-text " +
  "[&_a]:text-gold [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-gold-bright " +
  "[&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2 [&_ul>li]:ml-5 [&_ul>li]:list-disc " +
  "[&_ol]:flex [&_ol]:flex-col [&_ol]:gap-2 [&_ol>li]:ml-5 [&_ol>li]:list-decimal " +
  "[&_table]:w-full [&_table]:text-[15px] [&_th]:border-b [&_th]:border-line-strong [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-semibold [&_th]:text-text " +
  "[&_td]:border-b [&_td]:border-line [&_td]:px-3 [&_td]:py-2";

/** A long-form public page: guide, tool or policy. */
export function Article({
  section,
  title,
  lede,
  updated,
  minutes,
  children,
  related,
  cta = true,
}: {
  section?: { href: string; label: string };
  title: string;
  lede: string;
  updated: string;
  minutes?: number;
  children: ReactNode;
  related?: ContentEntry[];
  cta?: boolean;
}) {
  return (
    <article className="mx-auto w-full max-w-2xl px-5 pb-16 pt-8">
      {section ? (
        <Link href={section.href} className="text-sm text-muted hover:text-text">
          {section.label}
        </Link>
      ) : null}
      <h1 className="mt-2 font-display text-[36px] leading-[1.1] sm:text-[44px]">{title}</h1>
      <p className="mt-4 text-[19px] leading-snug text-muted">{lede}</p>
      <p className="tabular mt-4 text-[13px] text-faint">
        Updated {formatDate(updated)}
        {minutes ? ` · ${minutes} min read` : ""}
      </p>
      <div className={cn(proseClass, "mt-8")}>{children}</div>
      {cta ? <StartCta /> : null}
      {related && related.length > 0 ? (
        <section className="mt-12">
          <h2 className="font-display text-[22px]">Keep reading</h2>
          <div className="mt-4">
            <ContentList entries={related} />
          </div>
        </section>
      ) : null}
    </article>
  );
}

/** A highlighted aside inside an article. */
export function Callout({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <aside className="rounded-card border border-gold/30 bg-gold/[0.05] px-5 py-4 text-[15px] leading-relaxed">
      {title ? <p className="mb-1 font-semibold text-text">{title}</p> : null}
      {children}
    </aside>
  );
}

export function StartCta() {
  return (
    <div className="mt-12 flex flex-col items-start gap-4 rounded-card border border-felt bg-felt/25 p-6 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-display text-[21px] leading-snug">Keep your league’s score in one place</p>
        <p className="mt-1 text-[15px] text-muted">
          {APP_NAME} is free. It logs each game night and builds the leaderboard for you.
        </p>
      </div>
      <LinkButton href="/sign-up" className="shrink-0">
        Start a league
      </LinkButton>
    </div>
  );
}

export function ContentList({ entries }: { entries: ContentEntry[] }) {
  return (
    <ul className="flex flex-col gap-2.5">
      {entries.map((entry) => (
        <li key={entry.href}>
          <Link
            href={entry.href}
            className="card group flex items-center gap-4 rounded-card border border-line bg-surface px-5 py-4 transition-colors hover:border-line-strong hover:bg-raised"
          >
            <span className="min-w-0 flex-1">
              <span className="block font-display text-[19px] leading-snug text-text">{entry.title}</span>
              <span className="mt-1 block text-[15px] leading-snug text-muted">{entry.description}</span>
            </span>
            <ChevronRight
              className="size-5 shrink-0 text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-text"
              aria-hidden
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** The frame around an interactive tool. */
export function ToolCard({ children }: { children: ReactNode }) {
  return <Card className="not-prose flex flex-col gap-5 p-5 text-text sm:p-6">{children}</Card>;
}
