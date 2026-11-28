"use client";

import { useSyncExternalStore } from "react";
import { motion, AnimatePresence } from "framer-motion";

const CONSENT_COOKIE = "ib_cookie_consent";
const ONE_YEAR = 60 * 60 * 24 * 365;

export type CookieConsentChoice = "accepted" | "rejected";

/** Read the visitor's choice. Returns null until they pick one. */
export function getCookieConsent(): CookieConsentChoice | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${CONSENT_COOKIE}=(accepted|rejected)`));
  return (match?.[1] as CookieConsentChoice) ?? null;
}

function saveCookieConsent(choice: CookieConsentChoice) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CONSENT_COOKIE}=${choice}; Max-Age=${ONE_YEAR}; Path=/; SameSite=Lax${secure}`;
  window.dispatchEvent(new CustomEvent("cookie-consent", { detail: choice }));
}

function subscribe(onChange: () => void) {
  window.addEventListener("cookie-consent", onChange);
  return () => window.removeEventListener("cookie-consent", onChange);
}

export function CookieConsent() {
  // On the server the choice is unknown, so the banner only appears after hydration.
  const consent = useSyncExternalStore(subscribe, getCookieConsent, () => "unknown");
  const open = consent === null;

  const choose = (choice: CookieConsentChoice) => saveCookieConsent(choice);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-live="polite"
          aria-label="Cookie consent"
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="fixed inset-x-0 bottom-0 z-[90] border-t-2 border-black dark:border-white bg-white dark:bg-[#111] shadow-[0_-8px_30px_rgba(0,0,0,0.12)]"
        >
          <div className="max-w-7xl mx-auto px-4 md:px-6 py-5 flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
            <div className="flex-1">
              <p className="font-serif font-black text-lg text-zinc-950 dark:text-white">We use cookies</p>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                Essential cookies keep the site working. With your permission we also use cookies to understand how
                readers use The Indian Berg and to show relevant ads.
              </p>
            </div>
            <div className="flex gap-3 shrink-0">
              <button
                type="button"
                onClick={() => choose("rejected")}
                className="flex-1 md:flex-none px-6 py-2.5 border-2 border-zinc-900 dark:border-white text-sm font-bold text-zinc-900 dark:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={() => choose("accepted")}
                className="flex-1 md:flex-none px-6 py-2.5 border-2 border-red-700 bg-red-700 text-sm font-bold text-white hover:bg-red-800 hover:border-red-800 transition-colors"
              >
                Accept
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
