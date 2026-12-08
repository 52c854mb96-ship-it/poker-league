import type { ReactNode } from "react";
import { CONTACT_EMAIL } from "@/lib/brand";

export function Prose({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <article className="mx-auto w-full max-w-2xl px-5 pb-16 pt-8">
      <h1 className="font-display text-[34px] leading-tight">{title}</h1>
      <p className="mt-2 text-sm text-faint">Last updated {updated}</p>
      <div className="mt-8 flex flex-col gap-4 text-[15px] leading-relaxed text-muted [&_h2]:mt-4 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-text [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-text [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1.5">
        {children}
      </div>
    </article>
  );
}

export function ContactLine() {
  return CONTACT_EMAIL ? (
    <p>
      Questions? Write to <a className="text-gold underline" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
    </p>
  ) : (
    <p>Contact details will be published here before public launch.</p>
  );
}
