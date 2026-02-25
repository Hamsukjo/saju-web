"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  OAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  UserCredential,
} from "firebase/auth";

import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { saveIdToken } from "../../lib/auth-token";
import { getFirebaseWebAuth } from "../../lib/firebase-client";

type AuthMode = "signin" | "signup";

function getErrorMessage(err: unknown): string {
  if (!(err instanceof Error)) return "알 수 없는 오류";
  if (err.message.includes("auth/configuration-not-found"))
    return "Firebase Console에서 해당 로그인 공급자 설정이 필요합니다.";
  if (err.message.includes("auth/popup-closed-by-user"))
    return "로그인 팝업이 닫혔습니다.";
  return err.message;
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<AuthMode>("signin");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const router = useRouter();

  async function handleSuccess(cred: UserCredential) {
    const idToken = await cred.user.getIdToken(true);
    saveIdToken(idToken);
    setMessage("로그인 성공!");
    router.replace("/my-page");
  }

  async function onGoogle() {
    const auth = getFirebaseWebAuth();
    if (!auth) {
      setMessage("Firebase 설정이 필요합니다.");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      const cred = await signInWithPopup(auth, new GoogleAuthProvider());
      await handleSuccess(cred);
    } catch (err) {
      setMessage(`구글 로그인 실패: ${getErrorMessage(err)}`);
    } finally {
      setLoading(false);
    }
  }

  async function onKakao() {
    const auth = getFirebaseWebAuth();
    if (!auth) {
      setMessage("Firebase 설정이 필요합니다.");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      const cred = await signInWithPopup(
        auth,
        new OAuthProvider("oidc.kakao")
      );
      await handleSuccess(cred);
    } catch (err) {
      setMessage(`카카오 로그인 실패: ${getErrorMessage(err)}`);
    } finally {
      setLoading(false);
    }
  }

  async function onNaver() {
    const auth = getFirebaseWebAuth();
    if (!auth) {
      setMessage("Firebase 설정이 필요합니다.");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      const cred = await signInWithPopup(
        auth,
        new OAuthProvider("oidc.naver")
      );
      await handleSuccess(cred);
    } catch (err) {
      setMessage(`네이버 로그인 실패: ${getErrorMessage(err)}`);
    } finally {
      setLoading(false);
    }
  }

  async function onEmailSubmit(e: FormEvent) {
    e.preventDefault();
    const auth = getFirebaseWebAuth();
    if (!auth) {
      setMessage("Firebase 설정이 필요합니다.");
      return;
    }

    const eTrim = email.trim();
    if (!eTrim || !password) {
      setMessage("이메일과 비밀번호를 입력하세요.");
      return;
    }

    setLoading(true);
    setMessage("");
    try {
      const cred =
        mode === "signin"
          ? await signInWithEmailAndPassword(auth, eTrim, password)
          : await createUserWithEmailAndPassword(auth, eTrim, password);
      await handleSuccess(cred);
    } catch (err) {
      setMessage(
        `${mode === "signin" ? "로그인" : "회원가입"} 실패: ${getErrorMessage(err)}`
      );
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
          <Image
            src="/icons/kakao.svg"
            alt="카카오"
            width={24}
            height={24}
            sizes="24px"
          />
          <span className="flex-1">카카오로 시작하기</span>
          <span className="text-black/30">→</span>
        </button>

        <button
          type="button"
          onClick={onNaver}
          disabled={loading}
          className="flex w-full items-center gap-3 rounded-xl bg-[#18A53A] px-4 py-3.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          <Image
            src="/icons/naver.svg"
            alt="네이버"
            width={24}
            height={24}
            sizes="24px"
          />
          <span className="flex-1">네이버로 시작하기</span>
          <span className="text-white/30">→</span>
        </button>

        <button
          type="button"
          onClick={onGoogle}
          disabled={loading}
          className="flex w-full items-center gap-3 rounded-xl border border-border bg-white px-4 py-3.5 text-sm font-medium text-text-primary transition-colors hover:bg-bg-base disabled:opacity-50"
        >
          <Image
            src="/icons/google.svg"
            alt="구글"
            width={24}
            height={24}
            sizes="24px"
          />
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
          className={`rounded-lg py-2.5 text-sm font-medium transition-all ${mode === "signin"
              ? "bg-white text-text-primary shadow-sm"
              : "text-text-secondary"
            }`}
        >
          로그인
        </button>
        <button
          type="button"
          onClick={() => setMode("signup")}
          className={`rounded-lg py-2.5 text-sm font-medium transition-all ${mode === "signup"
              ? "bg-white text-text-primary shadow-sm"
              : "text-text-secondary"
            }`}
        >
          회원가입
        </button>
      </div>

      {/* Email Form */}
      <form onSubmit={onEmailSubmit} className="space-y-3">
        <div>
          <label
            htmlFor="email"
            className="mb-1 block text-sm font-medium text-text-primary"
          >
            이메일
          </label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
          />
        </div>
        <div>
          <label
            htmlFor="pw"
            className="mb-1 block text-sm font-medium text-text-primary"
          >
            비밀번호
          </label>
          <Input
            id="pw"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="8자 이상"
          />
        </div>
        <Button type="submit" fullWidth size="lg" disabled={loading} className="font-bold">
          {loading
            ? "처리 중..."
            : mode === "signin"
              ? "이메일로 시작"
              : "이메일로 가입"}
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
