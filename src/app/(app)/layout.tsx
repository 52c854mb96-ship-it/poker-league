import Link from "next/link";
import { Suspense } from "react";
import { SiteFooter } from "@/components/site-footer";
import { Avatar, LogoMark } from "@/components/ui";
import { APP_NAME } from "@/lib/brand";
import { requireUser } from "@/lib/session";

async function UserMenu() {
  const user = await requireUser();
  return (
    <Link
      href="/profile"
      aria-label={`Your profile, ${user.name}`}
      className="-mr-1.5 flex min-h-10 items-center gap-2.5 rounded-full py-1 pl-3 pr-1.5 text-sm font-medium text-muted transition-colors hover:bg-raised hover:text-text"
    >
      <span className="max-w-32 truncate">{user.name}</span>
      <Avatar name={user.name} seed={user.id} image={user.image} size={30} />
    </Link>
  );
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-ink/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between px-4">
          <Link href="/leagues" className="flex items-center gap-2.5">
            <LogoMark size={26} />
            <span className="hidden font-display text-[17px] min-[380px]:inline">{APP_NAME}</span>
          </Link>
          <Suspense fallback={<div className="skeleton h-8 w-28 rounded-full" />}>
            <UserMenu />
          </Suspense>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-16 pt-6">{children}</main>
      <SiteFooter narrow />
    </>
  );
}
