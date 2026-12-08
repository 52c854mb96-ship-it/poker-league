import Link from "next/link";
import { APP_NAME } from "@/lib/brand";

export function SiteFooter({ narrow = false }: { narrow?: boolean }) {
  return (
    <footer className="mt-auto border-t border-line">
      <div
        className={`mx-auto flex w-full flex-col gap-3 py-6 ${narrow ? "max-w-3xl px-4" : "max-w-5xl px-5"} text-[13px] text-faint sm:flex-row sm:items-center sm:justify-between`}
      >
        <p>
          {APP_NAME} keeps score only. It never handles money, bets or payments.
        </p>
        <nav className="flex gap-5">
          <Link href="/terms" className="hover:text-text">
            Terms
          </Link>
          <Link href="/privacy" className="hover:text-text">
            Privacy
          </Link>
        </nav>
      </div>
    </footer>
  );
}
