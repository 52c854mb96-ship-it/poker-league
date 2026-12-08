import type { Metadata } from "next";
import { ContentList, StartCta } from "@/components/article";
import { GUIDES, TOOLS } from "@/lib/content";

const description =
  "Practical advice for running a poker league among friends: formats, scoring, payouts and keeping the books straight.";

export const metadata: Metadata = {
  title: "Guides",
  description,
  alternates: { canonical: "/guides" },
};

export default function Page() {
  return (
    <div className="mx-auto w-full max-w-2xl px-5 pb-16 pt-8">
      <h1 className="font-display text-[36px] leading-[1.1] sm:text-[44px]">Guides</h1>
      <p className="mt-4 text-[19px] leading-snug text-muted">{description}</p>
      <div className="mt-8">
        <ContentList entries={GUIDES} />
      </div>
      <h2 className="mt-12 font-display text-[24px]">Tools</h2>
      <div className="mt-4">
        <ContentList entries={TOOLS} />
      </div>
      <StartCta />
    </div>
  );
}
