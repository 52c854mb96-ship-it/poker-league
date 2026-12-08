import type { ReactNode } from "react";
import { APP_NAME, CONTACT_EMAIL, OPERATOR } from "@/lib/brand";

export function Prose({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <article className="mx-auto w-full max-w-2xl px-5 pb-16 pt-8">
      <h1 className="font-display text-[34px] leading-tight">{title}</h1>
      <p className="mt-2 text-sm text-faint">Last updated {updated}</p>
      <div className="mt-8 flex flex-col gap-4 text-[15px] leading-relaxed text-muted [&_a]:text-gold [&_a]:underline [&_a]:underline-offset-2 [&_h2]:mt-4 [&_h2]:font-display [&_h2]:text-[22px] [&_h2]:text-text [&_h3]:font-semibold [&_h3]:text-text [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-text [&_table]:w-full [&_table]:text-[14px] [&_td]:border-b [&_td]:border-line [&_td]:px-2 [&_td]:py-2 [&_td]:align-top [&_th]:border-b [&_th]:border-line-strong [&_th]:px-2 [&_th]:py-2 [&_th]:text-left [&_th]:font-semibold [&_th]:text-text [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1.5">
        {children}
      </div>
    </article>
  );
}

/**
 * A set of labelled facts, stacked so it reads well on a phone where a
 * three-column table would not.
 */
export function Facts({ items }: { items: { title: ReactNode; rows: [string, ReactNode][] }[] }) {
  return (
    <div className="flex flex-col divide-y divide-line rounded-card border border-line bg-surface">
      {items.map((item, index) => (
        <div key={index} className="flex flex-col gap-2 px-4 py-3.5">
          <p className="text-text">{item.title}</p>
          <dl className="flex flex-col gap-1.5 text-[14px]">
            {item.rows.map(([label, value]) => (
              <div key={label} className="grid grid-cols-[6.5rem_1fr] gap-3">
                <dt className="text-faint">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}

/**
 * Who runs the service and how to reach them. Norwegian law expects this to
 * be easy to find, so it appears on the about, terms and privacy pages.
 */
export function OperatorDetails() {
  const hasAny = OPERATOR.name || OPERATOR.address || CONTACT_EMAIL;
  if (!hasAny) {
    return <p>The operator’s name and contact details will be published here before public launch.</p>;
  }
  return (
    <p>
      {APP_NAME} is run by <strong>{OPERATOR.name || "its operator"}</strong>
      {OPERATOR.orgNumber ? ` (organisation number ${OPERATOR.orgNumber})` : ""}
      {OPERATOR.address ? `, ${OPERATOR.address}` : ""}.
      {CONTACT_EMAIL ? (
        <>
          {" "}
          Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </>
      ) : null}
    </p>
  );
}

export function ContactLine() {
  return CONTACT_EMAIL ? (
    <p>
      Questions? Write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
    </p>
  ) : (
    <p>Contact details will be published here before public launch.</p>
  );
}
