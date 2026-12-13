import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

function sanitizeNextPath(nextParam: string | null): string {
  if (!nextParam) return "/";
  if (!nextParam.startsWith("/") || nextParam.startsWith("//")) {
    return "/";
  }
  return nextParam;
}

function buildRedirectUrl(request: Request, path: string): string {
  const { origin } = new URL(request.url);
  const forwardedHost = request.headers.get("x-forwarded-host");
  const isLocalEnv = process.env.NODE_ENV === "development";

  if (!isLocalEnv && forwardedHost) {
    return `https://${forwardedHost}${path}`;
  }
  return `${origin}${path}`;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const errorDescription = searchParams.get("error_description");
  const nextPath = sanitizeNextPath(searchParams.get("next"));

  if (!isSupabaseConfigured()) {
    return NextResponse.redirect(buildRedirectUrl(request, "/"));
  }

  if (errorDescription) {
    const encodedError = encodeURIComponent(errorDescription);
    return NextResponse.redirect(
      buildRedirectUrl(request, `/login?error=${encodedError}`)
    );
  }

  const supabase = await createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(buildRedirectUrl(request, nextPath));
    }

    const encodedError = encodeURIComponent(
      error.message || "ไม่สามารถยืนยันตัวตนได้ กรุณาลองใหม่อีกครั้ง"
    );
    return NextResponse.redirect(
      buildRedirectUrl(request, `/login?error=${encodedError}`)
    );
  }

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });

    if (!error) {
      const target = type === "recovery" ? "/reset-password" : nextPath;
      return NextResponse.redirect(buildRedirectUrl(request, target));
    }

    const encodedError = encodeURIComponent(
      error.message || "ลิงก์ยืนยันหมดอายุหรือไม่ถูกต้อง กรุณาขอลิงก์ใหม่อีกครั้ง"
    );
    return NextResponse.redirect(
      buildRedirectUrl(request, `/login?error=${encodedError}`)
    );
  }

  return NextResponse.redirect(
    buildRedirectUrl(
      request,
      `/login?error=${encodeURIComponent("ไม่พบรหัสยืนยันตัวตน กรุณาลองเข้าสู่ระบบอีกครั้ง")}`
    )
  );
}
