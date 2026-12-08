import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { LinkButton, LogoMark } from "@/components/ui";
import { APP_NAME } from "@/lib/brand";

export default function MarketingLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-4">
        <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
          <LogoMark />
          {APP_NAME}
        </Link>
        <nav className="flex items-center gap-1.5">
          <LinkButton href="/sign-in" variant="ghost" size="sm">
            Sign in
          </LinkButton>
          <LinkButton href="/sign-up" size="sm">
            Get started
          </LinkButton>
        </nav>
      </header>
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}
