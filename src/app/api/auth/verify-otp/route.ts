import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      token?: string;
    };

    const email = body.email?.trim().toLowerCase() ?? "";
    const token = body.token?.replace(/\s+/g, "").trim() ?? "";

    if (!email || token.length < 6) {
      return NextResponse.json(
        { error: "Enter the 6-digit verification code from your email." },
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

    let { error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: "email",
    });

    // Fallback for brand-new accounts whose token was issued as a signup confirmation OTP
    if (error) {
      const retry = await supabase.auth.verifyOtp({
        email,
        token,
        type: "signup",
      });
      error = retry.error;
    }

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Verification failed. Please try again.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
