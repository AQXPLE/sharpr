"use client";

import React, { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

interface GoogleCredentialResponse {
  credential?: string;
  select_by?: string;
}

interface GoogleIdConfiguration {
  client_id: string;
  callback: (response: GoogleCredentialResponse) => void;
  nonce?: string;
  ux_mode?: "popup" | "redirect";
  auto_select?: boolean;
  itp_support?: boolean;
  use_fedcm_for_prompt?: boolean;
}

interface GoogleButtonConfiguration {
  type?: "standard" | "icon";
  theme?: "outline" | "filled_blue" | "filled_black";
  size?: "large" | "medium" | "small";
  text?: "signin_with" | "signup_with" | "continue_with" | "signin";
  shape?: "rectangular" | "pill" | "circle" | "square";
  logo_alignment?: "left" | "center";
  width?: number;
}

interface GoogleAccountsId {
  initialize: (config: GoogleIdConfiguration) => void;
  renderButton: (
    parent: HTMLElement,
    options: GoogleButtonConfiguration
  ) => void;
  cancel: () => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsId;
      };
    };
  }
}

let gsiScriptPromise: Promise<void> | null = null;

function loadGoogleGsiScript(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Browser environment required."));
  }
  if (window.google?.accounts?.id) {
    return Promise.resolve();
  }
  if (gsiScriptPromise) {
    return gsiScriptPromise;
  }

  gsiScriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => {
          gsiScriptPromise = null;
          reject(new Error("Could not load Google Sign-In script."));
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
      gsiScriptPromise = null;
      reject(new Error("Could not load Google Sign-In script."));
    };
    document.head.appendChild(script);
  });

  return gsiScriptPromise;
}

/**
 * Generates a raw nonce (for Supabase signInWithIdToken) and its SHA-256 hex digest
 * (for Google Identity Services), matching Supabase's official nonce verification spec.
 */
async function generateNoncePair(): Promise<{
  rawNonce: string;
  hashedNonce: string;
}> {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  const rawNonce = btoa(String.fromCharCode(...Array.from(bytes)));
  const encoded = new TextEncoder().encode(rawNonce);
  const hashBuffer = await crypto.subtle.digest("SHA-256", encoded);
  const hashedNonce = Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return { rawNonce, hashedNonce };
}

interface GoogleIdTokenButtonProps {
  clientId: string;
  mode: "login" | "signup";
  disabled?: boolean;
  onAuthStart?: () => void;
  onAuthSuccess: () => void;
  onAuthError: (message: string) => void;
  onScriptUnavailable?: () => void;
}

export function GoogleIdTokenButton({
  clientId,
  mode,
  disabled = false,
  onAuthStart,
  onAuthSuccess,
  onAuthError,
  onScriptUnavailable,
}: GoogleIdTokenButtonProps) {
  const buttonHostRef = useRef<HTMLDivElement | null>(null);
  const nonceRef = useRef<string>("");
  const [initializing, setInitializing] = useState(true);
  const [verifying, setVerifying] = useState(false);

  const callbacksRef = useRef({
    onAuthStart,
    onAuthSuccess,
    onAuthError,
    onScriptUnavailable,
  });
  callbacksRef.current = {
    onAuthStart,
    onAuthSuccess,
    onAuthError,
    onScriptUnavailable,
  };

  useEffect(() => {
    let cancelled = false;

    const setup = async () => {
      setInitializing(true);
      try {
        await loadGoogleGsiScript();
        if (cancelled) return;

        const gsi = window.google?.accounts?.id;
        const host = buttonHostRef.current;
        if (!gsi || !host) {
          callbacksRef.current.onScriptUnavailable?.();
          return;
        }

        const { rawNonce, hashedNonce } = await generateNoncePair();
        if (cancelled) return;
        nonceRef.current = rawNonce;

        gsi.initialize({
          client_id: clientId,
          nonce: hashedNonce,
          ux_mode: "popup",
          auto_select: false,
          itp_support: true,
          use_fedcm_for_prompt: true,
          callback: async (response: GoogleCredentialResponse) => {
            if (!response.credential) {
              callbacksRef.current.onAuthError(
                "Google did not return a sign-in credential. Please try again."
              );
              return;
            }

            const supabase = getSupabaseBrowserClient();
            if (!supabase) {
              callbacksRef.current.onAuthError(
                "Authentication service is not configured."
              );
              return;
            }

            setVerifying(true);
            callbacksRef.current.onAuthStart?.();

            try {
              const { error } = await supabase.auth.signInWithIdToken({
                provider: "google",
                token: response.credential,
                nonce: nonceRef.current,
              });

              if (error) {
                callbacksRef.current.onAuthError(error.message);
                // Refresh nonce so a retry works cleanly
                void setup();
              } else {
                await supabase.auth.getSession();
                callbacksRef.current.onAuthSuccess();
              }
            } catch {
              callbacksRef.current.onAuthError(
                "Could not complete Google sign-in. Please try again."
              );
              void setup();
            } finally {
              setVerifying(false);
            }
          },
        });

        host.innerHTML = "";
        const measuredWidth = Math.min(
          400,
          Math.max(240, Math.floor(host.getBoundingClientRect().width) || 340)
        );

        gsi.renderButton(host, {
          type: "standard",
          theme: "outline",
          size: "large",
          shape: "pill",
          logo_alignment: "center",
          text: mode === "signup" ? "signup_with" : "signin_with",
          width: measuredWidth,
        });

        setInitializing(false);
      } catch {
        if (!cancelled) {
          setInitializing(false);
          callbacksRef.current.onScriptUnavailable?.();
        }
      }
    };

    void setup();

    return () => {
      cancelled = true;
    };
  }, [clientId, mode]);

  return (
    <div
      className={
        disabled || verifying ? "pointer-events-none opacity-65" : undefined
      }
    >
      <div className="relative flex min-h-[44px] w-full items-center justify-center">
        {(initializing || verifying) && (
          <div className="absolute inset-0 z-10 flex items-center justify-center gap-2 rounded-full bg-mellow text-xs font-semibold text-space">
            <Loader2 className="h-4 w-4 animate-spin text-space" />
            <span>
              {verifying
                ? "Completing Google sign-in..."
                : "Loading Google Sign-In..."}
            </span>
          </div>
        )}
        <div
          ref={buttonHostRef}
          className="flex min-h-[44px] w-full items-center justify-center overflow-hidden rounded-full"
        />
      </div>
    </div>
  );
}
