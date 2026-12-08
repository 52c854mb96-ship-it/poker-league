import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { LogoMark } from "@/components/ui";
import { APP_NAME } from "@/lib/brand";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col px-5 pb-12 pt-10 sm:pt-16">
        <Link
          href="/"
          className="mb-8 flex items-center gap-2.5 self-start font-semibold tracking-tight"
        >
          <LogoMark />
          {APP_NAME}
        </Link>
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
