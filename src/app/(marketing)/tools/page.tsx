import type { Metadata } from "next";
import { ContentList, StartCta } from "@/components/article";
import { GUIDES, TOOLS } from "@/lib/content";

const description =
  "Free calculators for home poker nights. No sign-up needed, and nothing you type leaves your browser.";

export const metadata: Metadata = {
  title: "Tools",
  description,
  alternates: { canonical: "/tools" },
};

export default function Page() {
  return (
    <div className="mx-auto w-full max-w-2xl px-5 pb-16 pt-8">
      <h1 className="font-display text-[36px] leading-[1.1] sm:text-[44px]">Tools</h1>
      <p className="mt-4 text-[19px] leading-snug text-muted">{description}</p>
      <div className="mt-8">
        <ContentList entries={TOOLS} />
      </div>
      <h2 className="mt-12 font-display text-[24px]">Guides</h2>
      <div className="mt-4">
        <ContentList entries={GUIDES} />
      </div>
      <StartCta />
    </div>
  );
}
