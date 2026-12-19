import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      mode?: "login" | "signup";
      redirectTo?: string;
    };

    const email = body.email?.trim().toLowerCase() ?? "";
    const mode = body.mode === "signup" ? "signup" : "login";
    const rawNext = body.redirectTo ?? "/dashboard";
    const safeNext =
      rawNext.startsWith("/") && !rawNext.startsWith("//")
        ? rawNext
        : "/dashboard";

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Authentication service is not configured." },
        { status: 500 }
      );
    }

    const { origin } = new URL(request.url);
    const forwardedHost = request.headers.get("x-forwarded-host");
    const forwardedProto = request.headers.get("x-forwarded-proto") || "https";
    const baseOrigin =
      process.env.NODE_ENV !== "development" && forwardedHost
        ? `${forwardedProto}://${forwardedHost}`
        : origin;

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: mode === "signup",
        emailRedirectTo: `${baseOrigin}/auth/callback?next=${encodeURIComponent(
          safeNext
        )}`,
      },
    });

    if (error) {
      const msg = error.message.toLowerCase();
      if (
        mode === "login" &&
        (msg.includes("signups not allowed") ||
          msg.includes("user not found") ||
          msg.includes("not found"))
      ) {
        return NextResponse.json(
          {
            error: "No Daily Benchmark account found for that email yet.",
            code: "no_account",
          },
          { status: 400 }
        );
      }

      if (msg.includes("rate limit") || error.status === 429) {
        return NextResponse.json(
          {
            error:
              "Too many code requests in a short time. Please wait a minute and try again.",
          },
          { status: 429 }
        );
      }

      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Could not reach authentication server. Please try again.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
