"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { createBrowserClient } from "@supabase/ssr";

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createBrowserClient(url, key);
}

type AuthMode = "signin" | "signup";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<AuthMode>("signin");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const router = useRouter();

  async function onKakao() {
    const supabase = getSupabase();
    if (!supabase) { setMessage("Supabase 설정이 필요합니다."); return; }
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "kakao",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) setMessage(`카카오 로그인 실패: ${error.message}`);
    setLoading(false);
  }

  async function onGoogle() {
    const supabase = getSupabase();
    if (!supabase) { setMessage("Supabase 설정이 필요합니다."); return; }
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) setMessage(`구글 로그인 실패: ${error.message}`);
    setLoading(false);
  }

  async function onEmailSubmit(e: FormEvent) {
    e.preventDefault();
    const supabase = getSupabase();
    if (!supabase) { setMessage("Supabase 설정이 필요합니다."); return; }

    const eTrim = email.trim();
    if (!eTrim || !password) {
      setMessage("이메일과 비밀번호를 입력하세요.");
      return;
    }

    setLoading(true);
    setMessage("");
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email: eTrim, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({ email: eTrim, password });
        if (error) throw error;
      }
      setMessage("로그인 성공!");
      router.replace("/");
    } catch (err: any) {
      setMessage(`${mode === "signin" ? "로그인" : "회원가입"} 실패: ${err.message || "알 수 없는 오류"}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="px-4 py-8 sm:px-6">
      <div className="mb-8 text-center">
        <h1 className="text-xl font-bold text-text-primary sm:text-2xl">
          시작하기
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          간편하게 로그인하고 사주를 확인하세요
        </p>
      </div>

      {/* Social Login Buttons */}
      <div className="mb-8 space-y-3">
        <button
          type="button"
          onClick={onKakao}
          disabled={loading}
          className="flex w-full items-center gap-3 rounded-xl bg-[#FEE500] px-4 py-3.5 text-sm font-medium text-[#191919] transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          <Image src="/icons/kakao.svg" alt="카카오" width={24} height={24} sizes="24px" />
          <span className="flex-1">카카오로 시작하기</span>
          <span className="text-black/30">→</span>
        </button>

        <button
          type="button"
          onClick={onGoogle}
          disabled={loading}
          className="flex w-full items-center gap-3 rounded-xl border border-border bg-white px-4 py-3.5 text-sm font-medium text-text-primary transition-colors hover:bg-bg-base disabled:opacity-50"
        >
          <Image src="/icons/google.svg" alt="구글" width={24} height={24} sizes="24px" />
          <span className="flex-1">Google 계정으로 시작</span>
          <span className="text-text-tertiary">→</span>
        </button>
      </div>

      {/* Divider */}
      <div className="mb-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-border" />
        <span className="text-xs text-text-tertiary">또는 이메일로</span>
        <div className="h-px flex-1 bg-border" />
      </div>

      {/* Mode Switch */}
      <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-bg-base p-1">
        <button
          type="button"
          onClick={() => setMode("signin")}
          className={`rounded-lg py-2.5 text-sm font-medium transition-all ${mode === "signin" ? "bg-white text-text-primary shadow-sm" : "text-text-secondary"}`}
        >
          로그인
        </button>
        <button
          type="button"
          onClick={() => setMode("signup")}
          className={`rounded-lg py-2.5 text-sm font-medium transition-all ${mode === "signup" ? "bg-white text-text-primary shadow-sm" : "text-text-secondary"}`}
        >
          회원가입
        </button>
      </div>

      {/* Email Form */}
      <form onSubmit={onEmailSubmit} className="space-y-3">
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-text-primary">이메일</label>
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" />
        </div>
        <div>
          <label htmlFor="pw" className="mb-1 block text-sm font-medium text-text-primary">비밀번호</label>
          <Input id="pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="8자 이상" />
        </div>
        <Button type="submit" fullWidth size="lg" disabled={loading} className="font-bold">
          {loading ? "처리 중..." : mode === "signin" ? "이메일로 시작" : "이메일로 가입"}
        </Button>
      </form>

      {/* Message */}
      {message && (
        <div
          className={`mt-4 rounded-xl px-4 py-3 text-sm font-medium ${message.includes("실패") || message.includes("오류")
              ? "bg-red-50 text-red-600"
              : message.includes("성공")
                ? "bg-green-50 text-green-600"
                : "bg-blue-50 text-brand-blue"
            }`}
        >
          {message}
        </div>
      )}
    </div>
  );
}
