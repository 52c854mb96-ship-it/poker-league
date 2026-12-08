import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/money";

/* ------------------------------- Buttons --------------------------------- */

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "md" | "sm";

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-[color,background-color,border-color,transform,box-shadow] duration-150 select-none active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap";

const buttonVariants: Record<ButtonVariant, string> = {
  primary: "btn-primary text-ink",
  secondary:
    "border border-line-strong bg-raised text-text hover:border-faint hover:bg-line",
  ghost: "text-muted hover:text-text hover:bg-raised",
  danger: "border border-loss/40 text-loss hover:bg-loss/10",
};

const buttonSizes: Record<ButtonSize, string> = {
  md: "min-h-11 px-4 text-[15px]",
  sm: "min-h-9 px-3 text-sm",
};

export function buttonClass(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
) {
  return cn(buttonBase, buttonVariants[variant], buttonSizes[size], className);
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClass(variant, size, className)} {...props} />;
}

type LinkButtonProps = ComponentProps<typeof Link> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function LinkButton({ variant, size, className, ...props }: LinkButtonProps) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}

/* -------------------------------- Forms ---------------------------------- */

export const inputClass =
  "w-full min-h-11 rounded-xl border border-line-strong bg-ink/60 px-3.5 text-[16px] text-text placeholder:text-faint transition-colors hover:border-faint focus:border-gold focus:outline-none disabled:opacity-50";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(inputClass, className)} {...props} />;
}

export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <select className={cn(inputClass, "appearance-none pr-9", className)} {...props}>
      {children}
    </select>
  );
}

export function Field({
  label,
  hint,
  htmlFor,
  children,
  className,
}: {
  label: string;
  hint?: ReactNode;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={htmlFor} className="text-sm font-medium text-text/90">
        {label}
      </label>
      {children}
      {hint ? <p className="text-[13px] leading-snug text-muted">{hint}</p> : null}
    </div>
  );
}

export function FormMessage({
  tone = "error",
  children,
}: {
  tone?: "error" | "success" | "info";
  children: ReactNode;
}) {
  if (!children) return null;
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-xl border px-3.5 py-2.5 text-sm leading-snug",
        tone === "error" && "border-loss/40 bg-loss/10 text-loss",
        tone === "success" && "border-win/40 bg-win/10 text-win",
        tone === "info" && "border-gold/40 bg-gold/10 text-gold-bright",
      )}
    >
      {children}
    </p>
  );
}

/* ------------------------------- Surfaces -------------------------------- */

export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("card rounded-card border border-line bg-surface", className)}
      {...props}
    />
  );
}

export function SectionTitle({
  children,
  action,
  className,
}: {
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between gap-3", className)}>
      <h2 className="text-[15px] font-semibold tracking-tight text-text">{children}</h2>
      {action}
    </div>
  );
}

export function PageTitle({
  title,
  description,
  action,
}: {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
      <div className="min-w-0">
        <h1 className="font-display text-[28px] leading-tight text-text">{title}</h1>
        {description ? (
          <p className="mt-1 text-[15px] leading-snug text-muted">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({
  title,
  children,
  action,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <Card className="flex flex-col items-center gap-3 border-dashed px-6 py-10 text-center">
      <p className="text-base font-medium text-text">{title}</p>
      {children ? (
        <p className="max-w-sm text-[15px] leading-snug text-muted">{children}</p>
      ) : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </Card>
  );
}

type BadgeTone = "neutral" | "gold" | "felt" | "loss";

export function Badge({
  tone = "neutral",
  children,
  className,
}: {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2 py-0.5 text-[12px] font-medium leading-4",
        tone === "neutral" && "border-line-strong text-muted",
        tone === "gold" && "border-gold/50 text-gold",
        tone === "felt" && "border-felt-bright/50 text-win",
        tone === "loss" && "border-loss/50 text-loss",
        className,
      )}
    >
      {children}
    </span>
  );
}

/* -------------------------------- Players -------------------------------- */

function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

function hueFor(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return hash % 360;
}

/** A player's picture, or their initials on a colour derived from their id. */
export function Avatar({
  name,
  seed,
  image,
  size = 36,
  className,
}: {
  name: string;
  seed?: string;
  image?: string | null;
  size?: number;
  className?: string;
}) {
  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- small, already-resized pictures served by our own route
      <img
        src={image}
        alt=""
        width={size}
        height={size}
        loading="lazy"
        decoding="async"
        className={cn("shrink-0 rounded-full bg-raised object-cover ring-1 ring-white/10", className)}
        style={{ width: size, height: size }}
      />
    );
  }
  const hue = hueFor(seed ?? name);
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold",
        className,
      )}
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.38),
        background: `hsl(${hue} 32% 20%)`,
        color: `hsl(${hue} 55% 78%)`,
        boxShadow: `inset 0 0 0 1px hsl(${hue} 35% 30%)`,
      }}
    >
      {initials(name)}
    </span>
  );
}

/**
 * A league's picture. Without one, a felt-green crest with the league's
 * initials stands in, so every league still has a face.
 */
export function LeagueEmblem({
  name,
  image,
  size = 48,
  className,
}: {
  name: string;
  image?: string | null;
  size?: number;
  className?: string;
}) {
  const radius = Math.round(size * 0.28);
  if (image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- small, already-resized pictures served by our own route
      <img
        src={image}
        alt=""
        width={size}
        height={size}
        decoding="async"
        className={cn("shrink-0 bg-raised object-cover ring-1 ring-white/10", className)}
        style={{ width: size, height: size, borderRadius: radius }}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={cn(
        "emblem inline-flex shrink-0 items-center justify-center font-display text-gold-bright",
        className,
      )}
      style={{ width: size, height: size, borderRadius: radius, fontSize: Math.round(size * 0.4) }}
    >
      {initials(name)}
    </span>
  );
}

/** Overlapping avatars for a quick sense of who is in the league. */
export function AvatarStack({
  people,
  max = 5,
  size = 28,
}: {
  people: { id: string; name: string; image?: string | null }[];
  max?: number;
  size?: number;
}) {
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;
  return (
    <span className="flex items-center" aria-hidden>
      {shown.map((person, index) => (
        <span
          key={person.id}
          className="rounded-full ring-2 ring-ink"
          style={{ marginLeft: index === 0 ? 0 : -Math.round(size * 0.22) }}
        >
          <Avatar name={person.name} seed={person.id} image={person.image} size={size} />
        </span>
      ))}
      {extra > 0 ? (
        <span
          className="tabular inline-flex items-center justify-center rounded-full bg-raised text-[11px] font-semibold text-muted ring-2 ring-ink"
          style={{ width: size, height: size, marginLeft: -Math.round(size * 0.22) }}
        >
          +{extra}
        </span>
      ) : null}
    </span>
  );
}

/* -------------------------------- Numbers -------------------------------- */

export function Money({
  amount,
  currency,
  signed = true,
  className,
}: {
  amount: number;
  currency: string;
  signed?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "tabular font-medium",
        signed && amount > 0 && "text-win",
        signed && amount < 0 && "text-loss",
        signed && amount === 0 && "text-muted",
        className,
      )}
    >
      {formatMoney(amount, currency, { signed })}
    </span>
  );
}

export function Stat({
  label,
  children,
  hint,
}: {
  label: string;
  children: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <Card className="flex flex-col gap-1 px-4 py-3.5">
      <span className="text-[13px] text-muted">{label}</span>
      <span className="tabular text-xl font-semibold text-text">{children}</span>
      {hint ? <span className="text-[13px] text-muted">{hint}</span> : null}
    </Card>
  );
}

/* --------------------------------- Brand --------------------------------- */

/** A poker chip seen from above. */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
      <circle cx="16" cy="16" r="15" fill="#174a35" stroke="#d9b65c" strokeWidth="1.5" />
      <circle
        cx="16"
        cy="16"
        r="11.5"
        stroke="#d9b65c"
        strokeWidth="3"
        strokeDasharray="6.02 6.02"
        strokeDashoffset="3"
      />
      <circle cx="16" cy="16" r="6.5" fill="#070b09" stroke="#d9b65c" strokeWidth="1.25" />
    </svg>
  );
}
