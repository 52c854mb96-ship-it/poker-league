import Link from "next/link";
import { Suspense } from "react";
import { SignOutButton } from "@/components/sign-out-button";
import { SiteFooter } from "@/components/site-footer";
import { Avatar, LogoMark } from "@/components/ui";
import { APP_NAME } from "@/lib/brand";
import { requireUser } from "@/lib/session";

async function UserMenu() {
  const user = await requireUser();
  return (
    <div className="flex items-center gap-1">
      <Link
        href="/profile"
        className="flex min-h-9 items-center gap-2 rounded-xl px-2 text-sm font-medium text-muted hover:bg-raised hover:text-text"
      >
        <Avatar name={user.name} seed={user.id} size={26} />
        <span className="max-w-28 truncate">{user.name}</span>
      </Link>
      <SignOutButton />
    </div>
  );
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-ink/85 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between px-4">
          <Link href="/leagues" className="flex items-center gap-2.5 font-semibold tracking-tight">
            <LogoMark size={26} />
            <span className="hidden min-[380px]:inline">{APP_NAME}</span>
          </Link>
          <Suspense fallback={<div className="skeleton h-8 w-32" />}>
            <UserMenu />
          </Suspense>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-16 pt-6">{children}</main>
      <SiteFooter narrow />
    </>
  );
}
