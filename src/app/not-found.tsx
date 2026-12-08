import { LinkButton, LogoMark } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center gap-4 px-5 py-20 text-center">
      <LogoMark size={44} />
      <h1 className="font-display text-[28px] leading-tight">Nothing at this address</h1>
      <p className="text-[15px] leading-snug text-muted">
        The page may have been removed, or you may not be a member of that league.
      </p>
      <LinkButton href="/leagues">Go to your leagues</LinkButton>
    </main>
  );
}
