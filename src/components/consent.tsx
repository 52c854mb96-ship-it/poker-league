"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  CONSENT_CHANGED_EVENT,
  CONSENT_COOKIE,
  CONSENT_MAX_AGE_DAYS,
  OPEN_SETTINGS_EVENT,
  OPTIONAL_PURPOSES,
  PURPOSES,
  parseConsent,
  readCookie,
  serializeConsent,
  type Consent,
  type OptionalPurpose,
} from "@/lib/consent";
import { Button } from "./ui";

function subscribe(onChange: () => void) {
  window.addEventListener(CONSENT_CHANGED_EVENT, onChange);
  return () => window.removeEventListener(CONSENT_CHANGED_EVENT, onChange);
}
const readStored = () => readCookie(document.cookie, CONSENT_COOKIE) ?? "";
// On the server, and until the page is interactive, nothing is assumed.
const readOnServer = () => "pending";

function store(consent: Consent) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(serializeConsent(consent))}; Path=/; Max-Age=${
    CONSENT_MAX_AGE_DAYS * 86400
  }; SameSite=Lax${secure}`;
  window.dispatchEvent(new Event(CONSENT_CHANGED_EVENT));
}

/** The visitor's current choice. `null` until they have made one. */
export function useConsent(): { ready: boolean; consent: Consent | null } {
  const raw = useSyncExternalStore(subscribe, readStored, readOnServer);
  if (raw === "pending") return { ready: false, consent: null };
  return { ready: true, consent: parseConsent(raw) };
}

/** Renders its children only once the visitor has said yes to that purpose. */
export function IfConsented({ purpose, children }: { purpose: OptionalPurpose; children: ReactNode }) {
  const { consent } = useConsent();
  return consent?.[purpose] ? <>{children}</> : null;
}

/** A link-styled button that opens the cookie settings from anywhere. */
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT))}
    >
      Cookie settings
    </button>
  );
}

const ALL_OFF: Consent = Object.fromEntries(OPTIONAL_PURPOSES.map((purpose) => [purpose, false]));
const ALL_ON: Consent = Object.fromEntries(OPTIONAL_PURPOSES.map((purpose) => [purpose, true]));

/**
 * Asks before anything optional is stored on the device.
 *
 * - Nothing optional is on until the visitor says yes.
 * - Saying no takes one tap, and the two buttons look the same.
 * - The banner does not block the page; ignoring it means no.
 * - The choice can be changed at any time from "Cookie settings".
 */
export function ConsentManager() {
  const { ready, consent } = useConsent();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [draft, setDraft] = useState<Consent>(ALL_OFF);
  const dialog = useRef<HTMLDialogElement>(null);
  const hasOptional = OPTIONAL_PURPOSES.length > 0;

  const openSettings = useCallback(() => {
    setDraft(parseConsent(readStored()) ?? ALL_OFF);
    setSettingsOpen(true);
  }, []);

  useEffect(() => {
    window.addEventListener(OPEN_SETTINGS_EVENT, openSettings);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, openSettings);
  }, [openSettings]);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (settingsOpen && !element.open) element.showModal();
    if (!settingsOpen && element.open) element.close();
  }, [settingsOpen]);

  const decide = (choice: Consent) => {
    store(choice);
    setSettingsOpen(false);
  };

  return (
    <>
      {ready && hasOptional && !consent && !settingsOpen ? (
        <section
          role="region"
          aria-label="Cookie consent"
          data-consent-banner
          className="rise fixed inset-x-0 bottom-0 z-50 border-t border-line-strong bg-surface/95 px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4 shadow-[0_-12px_40px_rgb(0_0_0/0.5)] backdrop-blur-md"
        >
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
            <div className="min-w-0 flex-1 text-[14px] leading-snug text-muted">
              <p className="font-display text-[18px] text-text">Your choice about cookies</p>
              <p className="mt-1">
                We use one necessary cookie to keep you signed in. With your permission we would also use{" "}
                {OPTIONAL_PURPOSES.map((purpose) => PURPOSES[purpose].title.toLowerCase()).join(" and ")}{" "}
                cookies. Saying no changes nothing about how the site works, and you can change your
                mind at any time under “Cookie settings” at the bottom of the page.{" "}
                <Link href="/cookies" className="text-text underline underline-offset-2">
                  Read the details
                </Link>
                .
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-2 min-[420px]:flex-row sm:flex-col lg:flex-row">
              <Button variant="secondary" className="flex-1" onClick={() => decide(ALL_OFF)}>
                Only necessary
              </Button>
              <Button variant="secondary" className="flex-1" onClick={() => decide(ALL_ON)}>
                Accept all
              </Button>
              <Button variant="ghost" className="flex-1" onClick={openSettings}>
                Choose
              </Button>
            </div>
          </div>
        </section>
      ) : null}

      <dialog
        ref={dialog}
        onClose={() => setSettingsOpen(false)}
        aria-labelledby="cookie-settings-title"
        className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-card border border-line-strong bg-surface p-0 text-text"
      >
        {settingsOpen ? (
          <div className="flex flex-col gap-5 p-6">
            <div>
              <h2 id="cookie-settings-title" className="font-display text-[24px] leading-tight">
                Cookie settings
              </h2>
              <p className="mt-1.5 text-[14px] leading-snug text-muted">
                Change this whenever you like. Details are on the{" "}
                <Link href="/cookies" className="text-text underline underline-offset-2" onClick={() => setSettingsOpen(false)}>
                  cookies page
                </Link>
                .
              </p>
            </div>

            <div className="flex flex-col divide-y divide-line rounded-xl border border-line">
              <div className="flex items-start gap-4 p-4">
                <div className="min-w-0 flex-1">
                  <p className="font-medium">Necessary</p>
                  <p className="mt-0.5 text-[14px] leading-snug text-muted">
                    Keeps you signed in and remembers this choice. The site cannot work without it, so it is
                    always on.
                  </p>
                </div>
                <span className="mt-0.5 text-[13px] text-faint">Always on</span>
              </div>
              {OPTIONAL_PURPOSES.map((purpose) => (
                <label key={purpose} className="flex cursor-pointer items-start gap-4 p-4">
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{PURPOSES[purpose].title}</span>
                    <span className="mt-0.5 block text-[14px] leading-snug text-muted">
                      {PURPOSES[purpose].body}
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    role="switch"
                    checked={Boolean(draft[purpose])}
                    onChange={(event) => setDraft((current) => ({ ...current, [purpose]: event.target.checked }))}
                    className="consent-switch mt-1"
                  />
                </label>
              ))}
            </div>

            {hasOptional ? (
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button variant="secondary" className="flex-1" onClick={() => decide(ALL_OFF)}>
                  Only necessary
                </Button>
                <Button variant="secondary" className="flex-1" onClick={() => decide(ALL_ON)}>
                  Accept all
                </Button>
                <Button className="flex-1" onClick={() => decide(draft)}>
                  Save my choice
                </Button>
              </div>
            ) : (
              <>
                <p className="text-[14px] leading-snug text-muted">
                  This site currently uses necessary cookies only, so there is nothing to switch off.
                </p>
                <Button variant="secondary" onClick={() => setSettingsOpen(false)}>
                  Close
                </Button>
              </>
            )}
          </div>
        ) : null}
      </dialog>
    </>
  );
}
