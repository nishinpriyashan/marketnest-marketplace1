"use client";

import { initializeAppCheck, ReCaptchaV3Provider } from "firebase/app-check";
import { getFirebaseClientApp } from "@/lib/firebase/client";

let appCheckInitialized = false;

/**
 * Initializes Firebase App Check in the browser when a reCAPTCHA site key is configured.
 */
export function initFirebaseAppCheck(): void {
  if (typeof window === "undefined" || appCheckInitialized) return;
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  if (!siteKey || siteKey === "your-recaptcha-site-key") return;

  try {
    initializeAppCheck(getFirebaseClientApp(), {
      provider: new ReCaptchaV3Provider(siteKey),
      isTokenAutoRefreshEnabled: true,
    });
    appCheckInitialized = true;
  } catch {
    // Ignore duplicate init
  }
}
