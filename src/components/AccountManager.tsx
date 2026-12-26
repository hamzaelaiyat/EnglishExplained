"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeftIcon,
  ArrowRightStartOnRectangleIcon,
  ChartBarIcon,
  CheckCircleIcon,
  ClockIcon,
  EyeIcon,
  EyeSlashIcon,
  KeyIcon,
  LockClosedIcon,
  MoonIcon,
  PaintBrushIcon,
  ShieldCheckIcon,
  SpeakerWaveIcon,
  SunIcon,
  UserCircleIcon,
  XMarkIcon,
} from "@heroicons/react/24/solid";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { getFirebaseServices, isFirebaseConfigured } from "@/lib/firebase";
import {
  applyPreferencesToDocument,
  DEFAULT_PREFERENCES,
  loadLocalPreferences,
  saveLocalPreferences,
  type AccentMode,
  type FontSizeMode,
  type ThemeMode,
  type UserPreferences,
} from "@/lib/preferences";
import { loadApiKeys, saveApiKeys } from "@/lib/tts";

type PanelId = "profile" | "appearance" | "accessibility" | "keys" | "progress";

const PROGRESS_KEY = "tee_progress_v1";
const BOOKMARK_KEY = "tee_bookmarks_v1";

const SHOWCASE_WORDS = [
  {
    unit: "Ministry U1",
    word: "safeguard",
    pos: "verb",
    quote: "To safeguard the carvings before crowds wear them down.",
    status: "Learned",
  },
  {
    unit: "Upstream U1",
    word: "eloquent",
    pos: "adjective",
    quote: "Her eloquent account brought every stone wall to life.",
    status: "Learned",
  },
  {
    unit: "Ministry U3",
    word: "verify",
    pos: "verb",
    quote: "Verify the website address with a trusted source before clicking.",
    status: "Learned",
  },
  {
    unit: "Ministry U4",
    word: "sustainable",
    pos: "adjective",
    quote: "Small habits make green campaigns far more sustainable.",
    status: "Learned",
  },
  {
    unit: "Upstream U5",
    word: "biological clock",
    pos: "noun phrase",
    quote: "Irregular sleep throws your biological clock completely out of sync.",
    status: "Learned",
  },
];

export function AccountManager() {
  const [panel, setPanel] = useState<PanelId>("profile");
  const [prefs, setPrefs] = useState<UserPreferences>(DEFAULT_PREFERENCES);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signup");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [verifyPendingEmail, setVerifyPendingEmail] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const [emailBlurError, setEmailBlurError] = useState("");
  const [passwordBlurError, setPasswordBlurError] = useState("");
  const [pwnedStatus, setPwnedStatus] = useState<"idle" | "checking" | "safe" | "breached">("idle");
  const [slots, setSlots] = useState<string[]>(Array(10).fill(""));
  const [stats, setStats] = useState({ learned: 0, weak: 0, saved: 0 });
  const [avatarUrl, setAvatarUrl] = useState("");
  const [profileBannerUrl, setProfileBannerUrl] = useState("");

  useEffect(() => {
    try {
      const a = window.localStorage.getItem("tee_profile_avatar_v1");
      if (a) setAvatarUrl(a);
      const b = window.localStorage.getItem("tee_profile_banner_v1");
      if (b) setProfileBannerUrl(b);
    } catch {}
  }, []);

  function handleProfileImage(
    e: React.ChangeEvent<HTMLInputElement>,
    key: "tee_profile_avatar_v1" | "tee_profile_banner_v1",
    setter: (v: string) => void,
    label: string
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    const isAvatar = key === "tee_profile_avatar_v1";
    const maxW = isAvatar ? 256 : 960;
    const maxH = isAvatar ? 256 : 320;
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = Math.min(1, maxW / img.width, maxH / img.height);
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, w, h);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
      setter(dataUrl);
      try {
        window.localStorage.setItem(key, dataUrl);
        if (user) {
          const services = getFirebaseServices();
          if (services) {
            const field = isAvatar ? "avatarUrl" : "profileBannerUrl";
            void setDoc(doc(services.db, "users", user.uid), { [field]: dataUrl }, { merge: true });
          }
        }
        setStatusMsg(`${label} saved${user ? " to Firebase" : ""}.`);
      } catch {}
    };
    img.src = objectUrl;
  }
  const [showcaseIdx, setShowcaseIdx] = useState(0);
  const firebaseReady = isFirebaseConfigured();

  useEffect(() => {
    const timer = window.setInterval(() => {
      setShowcaseIdx((i) => (i + 1) % SHOWCASE_WORDS.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const local = loadLocalPreferences();
    setPrefs(local);
    setFullName(local.displayName);
    applyPreferencesToDocument(local);

    const savedKeys = loadApiKeys();
    setSlots(Array.from({ length: 10 }, (_, i) => savedKeys[i] || ""));

    try {
      const p = JSON.parse(window.localStorage.getItem(PROGRESS_KEY) || "{}");
      const b = JSON.parse(window.localStorage.getItem(BOOKMARK_KEY) || "[]");
      const values = Object.values(p);
      setStats({
        learned: values.filter((v) => v === "learned").length,
        weak: values.filter((v) => v === "weak").length,
        saved: Array.isArray(b) ? b.length : 0,
      });
    } catch {
      // Ignore invalid local storage
    }

    const services = getFirebaseServices();
    if (!services) {
      setAuthReady(true);
      return;
    }

    const unsub = onAuthStateChanged(services.auth, async (current) => {
      setUser(current);
      setAuthReady(true);
      if (!current) return;

      try {
        const snap = await getDoc(doc(services.db, "users", current.uid));
        if (snap.exists()) {
          const remote = snap.data() as Partial<UserPreferences>;
          const merged: UserPreferences = {
            ...loadLocalPreferences(),
            displayName: remote.displayName ?? current.displayName ?? "",
            theme:
              remote.theme === "dark" || remote.theme === "auto" || remote.theme === "light"
                ? remote.theme
                : local.theme,
            fontSize:
              remote.fontSize === "sm" || remote.fontSize === "md" || remote.fontSize === "lg"
                ? remote.fontSize
                : local.fontSize,
            accent:
              remote.accent === "lavender" || remote.accent === "sky" || remote.accent === "sage"
                ? remote.accent
                : local.accent,
            cloudMotion:
              typeof remote.cloudMotion === "boolean" ? remote.cloudMotion : local.cloudMotion,
            highContrast:
              typeof remote.highContrast === "boolean" ? remote.highContrast : local.highContrast,
            reducedMotion:
              typeof remote.reducedMotion === "boolean"
                ? remote.reducedMotion
                : local.reducedMotion,
            wideSpacing:
              typeof remote.wideSpacing === "boolean" ? remote.wideSpacing : local.wideSpacing,
            focusRings:
              typeof remote.focusRings === "boolean" ? remote.focusRings : local.focusRings,
          };
          setPrefs(merged);
          saveLocalPreferences(merged);
          applyPreferencesToDocument(merged);
          window.dispatchEvent(new Event("tee-preferences-updated"));
        } else if (current.displayName) {
          const next = { ...loadLocalPreferences(), displayName: current.displayName };
          setPrefs(next);
          saveLocalPreferences(next);
          window.dispatchEvent(new Event("tee-preferences-updated"));
        }
      } catch {
        // Keep local preferences if Firestore read fails
      }
    });

    return () => unsub();
  }, []);

  async function persistPrefs(next: UserPreferences, notice = "Saved.") {
    setPrefs(next);
    saveLocalPreferences(next);
    applyPreferencesToDocument(next);
    window.dispatchEvent(new Event("tee-preferences-updated"));

    const services = getFirebaseServices();
    if (services && user) {
      try {
        const trimmedName = next.displayName.trim();
        await setDoc(
          doc(services.db, "users", user.uid),
          {
            ...(trimmedName ? { displayName: trimmedName.slice(0, 60) } : {}),
            theme: next.theme,
            fontSize: next.fontSize,
            accent: next.accent,
            cloudMotion: next.cloudMotion,
            highContrast: next.highContrast,
            reducedMotion: next.reducedMotion,
            wideSpacing: next.wideSpacing,
            focusRings: next.focusRings,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
        if (trimmedName && trimmedName !== user.displayName) {
          await updateProfile(user, { displayName: trimmedName.slice(0, 60) });
        }
        setStatusMsg(`${notice} Synced to your account.`);
        return;
      } catch {
        setStatusMsg(`${notice} Saved locally (cloud sync pending).`);
        return;
      }
    }
    setStatusMsg(`${notice} Saved on this device.`);
  }

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = window.setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [resendCooldown]);

  async function checkPasswordBreached(pwd: string): Promise<boolean> {
    if (typeof window === "undefined" || !window.crypto?.subtle) return false;
    try {
      const encoded = new TextEncoder().encode(pwd);
      const hashBuf = await window.crypto.subtle.digest("SHA-1", encoded);
      const hex = Array.from(new Uint8Array(hashBuf))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("")
        .toUpperCase();
      const prefix = hex.slice(0, 5);
      const suffix = hex.slice(5);
      const res = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`);
      if (!res.ok) return false;
      const body = await res.text();
      return body.split("\n").some((line) => line.startsWith(suffix + ":"));
    } catch {
      return false;
    }
  }

  async function handleEmailAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setStatusMsg("");
    const services = getFirebaseServices();
    if (!services) {
      setAuthError("Add your Firebase keys in .env.local first to enable accounts.");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setAuthError("Please enter a valid email address.");
      return;
    }
    if (authMode === "signup") {
      if (password.length < 12) {
        setAuthError("Use at least 12 characters (a passphrase works great).");
        return;
      }
      setPwnedStatus("checking");
      const breached = await checkPasswordBreached(password);
      setPwnedStatus(breached ? "breached" : "safe");
      if (breached) {
        setAuthError("This password appeared in a known data breach. Please choose another.");
        return;
      }
    }

    try {
      if (authMode === "signup") {
        const cred = await createUserWithEmailAndPassword(services.auth, normalizedEmail, password);
        const cleanName = fullName.trim().slice(0, 60);
        if (cleanName) {
          await updateProfile(cred.user, { displayName: cleanName });
          const next = { ...prefs, displayName: cleanName };
          setPrefs(next);
          saveLocalPreferences(next);
          window.dispatchEvent(new Event("tee-preferences-updated"));
        }
        await sendEmailVerification(cred.user).catch(() => undefined);
        setVerifyPendingEmail(normalizedEmail);
        setResendCooldown(30);
        setStatusMsg("If this email isn't registered yet, we've sent a verification link.");
      } else {
        await signInWithEmailAndPassword(services.auth, normalizedEmail, password);
        setStatusMsg("Signed in.");
      }
      setPassword("");
    } catch {
      // Neutral error to prevent user enumeration
      setAuthError(
        authMode === "signup"
          ? "If this email isn't registered yet, we've sent a verification link."
          : "Invalid email or password."
      );
    }
  }

  async function handleResendVerification() {
    if (resendCooldown > 0) return;
    const services = getFirebaseServices();
    if (!services?.auth.currentUser) return;
    await sendEmailVerification(services.auth.currentUser).catch(() => undefined);
    setResendCooldown(30);
    setStatusMsg("Verification link sent.");
  }

  async function handleForgotPassword() {
    setAuthError("");
    setStatusMsg("");
    const services = getFirebaseServices();
    if (!services) {
      setAuthError("Add your Firebase keys in .env.local first to reset passwords.");
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setAuthError("Enter your email address above first, then click Forgot password.");
      return;
    }
    await sendPasswordResetEmail(services.auth, normalizedEmail).catch(() => undefined);
    // Neutral message to prevent user enumeration
    setStatusMsg("If an account exists for that email, we've sent a password reset link.");
  }

  async function handleGoogleSignIn() {
    setAuthError("");
    const services = getFirebaseServices();
    if (!services) {
      setAuthError("Add your Firebase keys in .env.local first to enable Google sign-in.");
      return;
    }
    try {
      await signInWithPopup(services.auth, new GoogleAuthProvider());
      setStatusMsg("Signed in with Google.");
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Google sign-in failed.");
    }
  }

  async function handleSignOut() {
    const services = getFirebaseServices();
    if (!services) return;
    await signOut(services.auth);
    setStatusMsg("Signed out.");
  }

  function handleSaveKeys() {
    const kept = saveApiKeys(slots);
    setStatusMsg(`Saved ${kept.length}/10 audio keys in this browser.`);
  }

  function handleResetProgress() {
    window.localStorage.removeItem(PROGRESS_KEY);
    window.localStorage.removeItem(BOOKMARK_KEY);
    setStats({ learned: 0, weak: 0, saved: 0 });
    setStatusMsg("Local study progress cleared.");
  }

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--surface-bg)] text-sm text-[var(--ink-faint)]">
        Loading account...
      </div>
    );
  }

  // GATE: Account management is accessible ONLY after signing in.
  // Before sign-in, show the split-card Sign In / Sign Up page inspired by the uploaded layout.
  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--surface-bg)] p-4 sm:p-8">
        <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[30px] border border-[var(--hairline)] bg-[var(--card-bg)] shadow-xl lg:h-[640px] lg:grid-cols-12">
          {/* Left Form Panel */}
          <div
            className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-5 lg:h-full lg:overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            style={{
              background:
                "linear-gradient(165deg, var(--card-bg) 0%, var(--sky-pale) 58%, var(--accent-soft) 100%)",
            }}
          >
            <div className="flex items-center justify-between">
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--hairline)] bg-[var(--card-bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink)] no-underline"
              >
                <img src="/b2-logo.png" alt="B2" className="brand-logo-img h-4 w-auto" />
                <span>The English, Explained</span>
              </Link>

              <Link
                href="/"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--card-bg)] text-[var(--ink-soft)] no-underline lg:hidden"
                aria-label="Back to study"
              >
                <XMarkIcon className="h-4 w-4" />
              </Link>
            </div>

            <div className="my-8">
              <h1 className="font-serif-editorial m-0 text-[2.3rem] font-normal leading-tight text-[var(--ink)]">
                {authMode === "signup" ? "Create an account" : "Welcome back"}
              </h1>
              <p className="mt-1.5 text-sm text-[var(--ink-soft)]">
                {authMode === "signup"
                  ? "Sign up to unlock your Account Manager, themes, and 10 BYOK audio keys."
                  : "Sign in to access your saved study preferences and audio keys."}
              </p>

              {!firebaseReady && (
                <div className="mt-4 rounded-2xl border border-[var(--hairline)] bg-[var(--amber-soft)] px-4 py-3 text-xs text-[var(--amber)]">
                  Add your Firebase keys in <code>.env.local</code> to activate cloud sign-in.
                </div>
              )}

              <button
                type="button"
                onClick={handleGoogleSignIn}
                className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[var(--hairline)] bg-[var(--card-bg)] px-4 py-2.5 text-sm font-medium text-[var(--ink)] transition hover:opacity-85"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>

              <div className="my-4 flex items-center gap-3 text-[11px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
                <span className="h-px flex-1 bg-[var(--hairline)]" />
                <span>or</span>
                <span className="h-px flex-1 bg-[var(--hairline)]" />
              </div>

              <form onSubmit={handleEmailAuth} className="space-y-3">
                {authMode === "signup" && (
                  <label className="block space-y-1">
                    <span className="pl-2 text-xs text-[var(--ink-faint)]">Full name</span>
                    <input
                      type="text"
                      name="name"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your name"
                      maxLength={60}
                      className="w-full rounded-full border border-[var(--hairline)] bg-[var(--card-bg)] px-4 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
                    />
                  </label>
                )}

                <label className="block space-y-1">
                  <span className="pl-2 text-xs text-[var(--ink-faint)]">Email</span>
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailBlurError) setEmailBlurError("");
                    }}
                    onBlur={() => {
                      const v = email.trim().toLowerCase();
                      if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
                        setEmailBlurError("Enter a valid email address.");
                      } else {
                        setEmailBlurError("");
                      }
                    }}
                    placeholder="you@example.com"
                    className="w-full rounded-full border border-[var(--hairline)] bg-[var(--card-bg)] px-4 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
                  />
                  {emailBlurError && (
                    <p className="m-0 pl-2 text-[11px] text-[var(--rose)]">{emailBlurError}</p>
                  )}
                </label>

                <label className="block space-y-1">
                  <div className="flex items-center justify-between px-2">
                    <span className="text-xs text-[var(--ink-faint)]">
                      {authMode === "signup" ? "Password (12+ chars or passphrase)" : "Password"}
                    </span>
                    {authMode === "signin" && (
                      <button
                        type="button"
                        onClick={handleForgotPassword}
                        className="cursor-pointer border-0 bg-transparent p-0 text-xs font-medium text-[var(--accent-deep)] underline underline-offset-4 hover:opacity-80"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative flex items-center">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      autoComplete={authMode === "signup" ? "new-password" : "current-password"}
                      required
                      minLength={authMode === "signup" ? 12 : 6}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (passwordBlurError) setPasswordBlurError("");
                        if (pwnedStatus !== "idle") setPwnedStatus("idle");
                      }}
                      onBlur={async () => {
                        if (authMode !== "signup" || !password) return;
                        if (password.length < 12) {
                          setPasswordBlurError("Use at least 12 characters.");
                          return;
                        }
                        setPasswordBlurError("");
                        setPwnedStatus("checking");
                        const breached = await checkPasswordBreached(password);
                        setPwnedStatus(breached ? "breached" : "safe");
                      }}
                      placeholder={
                        authMode === "signup" ? "At least 12 characters" : "Enter your password"
                      }
                      className="w-full rounded-full border border-[var(--hairline)] bg-[var(--card-bg)] py-2 pl-4 pr-10 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 cursor-pointer border-0 bg-transparent p-1 text-[var(--ink-faint)] hover:text-[var(--ink)]"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeSlashIcon className="h-4 w-4" />
                      ) : (
                        <EyeIcon className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {passwordBlurError && (
                    <p className="m-0 pl-2 text-[11px] text-[var(--rose)]">{passwordBlurError}</p>
                  )}
                  {authMode === "signup" && (
                    <div className="flex flex-wrap gap-x-4 gap-y-1 pl-2 pt-1 text-[11px]">
                      <span
                        className={
                          password.length >= 12 ? "text-[var(--sage)]" : "text-[var(--ink-faint)]"
                        }
                      >
                        {password.length >= 12 ? "✓" : "○"} 12+ characters
                      </span>
                      <span
                        className={
                          pwnedStatus === "safe"
                            ? "text-[var(--sage)]"
                            : pwnedStatus === "breached"
                            ? "text-[var(--rose)]"
                            : "text-[var(--ink-faint)]"
                        }
                      >
                        {pwnedStatus === "checking"
                          ? "Checking breaches..."
                          : pwnedStatus === "safe"
                          ? "✓ Not in known breaches"
                          : pwnedStatus === "breached"
                          ? "✗ Found in data breach"
                          : "○ Breach check"}
                      </span>
                    </div>
                  )}
                </label>

                {authError && <p className="m-0 pl-2 text-xs text-[var(--rose)]">{authError}</p>}

                {verifyPendingEmail && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--hairline)] bg-[var(--surface-bg)] px-3.5 py-2.5 text-xs text-[var(--ink-soft)]">
                    <button
                      type="button"
                      disabled={resendCooldown > 0}
                      onClick={handleResendVerification}
                      className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-[var(--accent-deep)] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend link"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setVerifyPendingEmail("")}
                      className="cursor-pointer border-0 bg-transparent p-0 text-[var(--ink-faint)] underline underline-offset-4"
                    >
                      Change email
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  className="mt-1 w-full cursor-pointer rounded-full bg-[var(--accent-deep)] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
                >
                  {authMode === "signup" ? "Create account" : "Sign in"}
                </button>
              </form>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-soft)]">
              <span>
                {authMode === "signup" ? "Have an account?" : "New here?"}{" "}
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode(authMode === "signup" ? "signin" : "signup");
                    setAuthError("");
                  }}
                  className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-[var(--ink)] underline underline-offset-4"
                >
                  {authMode === "signup" ? "Sign in" : "Create account"}
                </button>
              </span>

              <Link
                href="/"
                className="text-[var(--ink-faint)] underline underline-offset-4 hover:text-[var(--ink)]"
              >
                Continue as guest
              </Link>
            </div>
          </div>

          {/* Right Visual Showcase Panel */}
          <div className="hero-sky relative hidden overflow-hidden p-8 lg:col-span-7 lg:flex lg:flex-col lg:justify-between">
            <div className="relative z-10 flex justify-end">
              <Link
                href="/"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--card-bg)] text-[var(--ink)] no-underline shadow-sm transition hover:opacity-85"
                aria-label="Back to study"
              >
                <XMarkIcon className="h-4 w-4" />
              </Link>
            </div>

            <img
              src="/cloud.png"
              alt=""
              aria-hidden="true"
              style={{ opacity: "calc(0.9 * var(--cloud-opacity-mul))" }}
              className="cloud-drift-left pointer-events-none absolute -bottom-10 -left-16 w-[520px] max-w-none select-none"
            />
            <img
              src="/cloud.png"
              alt=""
              aria-hidden="true"
              style={{ opacity: "calc(0.9 * var(--cloud-opacity-mul))" }}
              className="cloud-drift-right pointer-events-none absolute -bottom-10 -right-16 w-[520px] max-w-none select-none"
            />

            {/* Floating Study Preview Cards */}
            <div className="relative z-10 mx-auto my-auto flex w-full max-w-md flex-col gap-4">
              <div
                key={SHOWCASE_WORDS[showcaseIdx].word}
                className="mist-rise w-[82%] rounded-2xl border border-[var(--hairline)] bg-[var(--header-bg)] p-4 shadow-md backdrop-blur-md"
              >
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--accent-deep)]">
                  <span>{SHOWCASE_WORDS[showcaseIdx].unit}</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--sage-soft)] px-2 py-0.5 text-[10px] normal-case tracking-normal text-[var(--sage)]">
                    <CheckCircleIcon className="h-3 w-3" /> {SHOWCASE_WORDS[showcaseIdx].status}
                  </span>
                </div>
                <p className="font-serif-editorial m-0 mt-1 text-2xl text-[var(--ink)]">
                  {SHOWCASE_WORDS[showcaseIdx].word}{" "}
                  <span className="text-sm italic text-[var(--ink-faint)]">
                    {SHOWCASE_WORDS[showcaseIdx].pos}
                  </span>
                </p>
                <p className="m-0 mt-1 text-xs text-[var(--ink-soft)]">
                  &ldquo;{SHOWCASE_WORDS[showcaseIdx].quote}&rdquo;
                </p>
              </div>

              <div className="ml-auto w-[78%] rounded-2xl border border-[var(--hairline)] bg-[var(--header-bg)] p-4 shadow-md backdrop-blur-md">
                <div className="flex items-center justify-between text-xs font-semibold text-[var(--ink)]">
                  <span>Personal Study Sync</span>
                  <SpeakerWaveIcon className="h-4 w-4 text-[var(--accent)]" />
                </div>
                <p className="m-0 mt-1 text-xs text-[var(--ink-soft)]">
                  Light, Dark, or Time-based theme, accessibility controls, and up to 10 private
                  Google AI Studio TTS keys.
                </p>
              </div>
            </div>

            <div className="relative z-10 text-xs text-[var(--ink-soft)]">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <LockClosedIcon className="h-3.5 w-3.5 text-[var(--accent-deep)]" />
                Owner-only Firestore rules protect your profile and progress.
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // AUTHENTICATED VIEW: Full-Page Account Manager with Sidebar
  const sidebarItems: { id: PanelId; label: string; icon: typeof UserCircleIcon }[] = [
    { id: "profile", label: "Account & Name", icon: UserCircleIcon },
    { id: "appearance", label: "Theme & Style", icon: PaintBrushIcon },
    { id: "accessibility", label: "Accessibility", icon: EyeIcon },
    { id: "keys", label: "Audio Keys (10)", icon: KeyIcon },
    { id: "progress", label: "Study Progress", icon: ChartBarIcon },
  ];

  const themeChoices: { id: ThemeMode; label: string; hint: string; icon: typeof SunIcon }[] = [
    { id: "light", label: "Light", hint: "Clear daytime sky", icon: SunIcon },
    { id: "dark", label: "Dark", hint: "Calm night sky", icon: MoonIcon },
    { id: "auto", label: "Auto (Time)", hint: "Dark 19:00 to 06:00", icon: ClockIcon },
  ];

  const accentChoices: { id: AccentMode; label: string; swatch: string }[] = [
    { id: "lavender", label: "Lavender", swatch: "#7856e8" },
    { id: "sky", label: "Sky Blue", swatch: "#2563eb" },
    { id: "sage", label: "Sage", swatch: "#0f766e" },
  ];

  const fontChoices: { id: FontSizeMode; label: string; sample: string }[] = [
    { id: "sm", label: "Compact", sample: "14px" },
    { id: "md", label: "Default", sample: "16px" },
    { id: "lg", label: "Large", sample: "18px" },
  ];

  return (
    <div className="min-h-screen bg-[var(--surface-bg)] text-[var(--ink)]">
      {/* Top Bar */}
      <header className="sticky top-0 z-50 flex h-[56px] items-center justify-between border-b border-[var(--hairline)] bg-[var(--header-bg)] px-5 backdrop-blur-md sm:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-soft)] no-underline transition hover:text-[var(--ink)]"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          <span>Back to Study</span>
        </Link>
        <Link href="/" aria-label="The English, Explained">
          <img src="/b2-logo.png" alt="B2" className="brand-logo-img h-[28px] w-auto" />
        </Link>
      </header>

      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 md:flex-row md:gap-10 md:px-8 md:py-12">
        {/* Sidebar */}
        <aside className="w-full shrink-0 md:w-64">
          <div className="mb-6 hidden md:block">
            <h1 className="font-serif-editorial m-0 text-[2.2rem] font-normal leading-tight text-[var(--ink)]">
              Account Manager
            </h1>
            <p className="mt-1 text-xs text-[var(--ink-faint)]">{user.email}</p>
          </div>

          <nav
            data-hscroll="true"
            className="no-scrollbar flex flex-nowrap gap-2 overflow-x-auto pb-1 md:flex-col md:gap-1.5"
            aria-label="Account sections"
          >
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const active = panel === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setPanel(item.id);
                    setStatusMsg("");
                    setAuthError("");
                  }}
                  className={`flex shrink-0 cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition ${
                    active
                      ? "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-deep)]"
                      : "border-transparent bg-transparent text-[var(--ink-soft)] hover:bg-[var(--card-bg)] hover:text-[var(--ink)]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleSignOut}
            className="mt-6 hidden w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[var(--hairline)] bg-[var(--card-bg)] px-4 py-2 text-xs font-medium text-[var(--ink-soft)] transition hover:text-[var(--ink)] md:flex"
          >
            <ArrowRightStartOnRectangleIcon className="h-4 w-4" />
            <span>Sign out</span>
          </button>
        </aside>

        {/* Main Content Panel */}
        <main className="min-w-0 flex-1 rounded-3xl border border-[var(--hairline)] bg-[var(--card-bg)] p-6 shadow-sm sm:p-8">
          {statusMsg && (
            <div className="mb-5 rounded-xl border border-[var(--hairline)] bg-[var(--sage-soft)] px-4 py-2.5 text-xs font-medium text-[var(--sage)]">
              {statusMsg}
            </div>
          )}

          {/* PROFILE */}
          {panel === "profile" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif-editorial m-0 text-[2rem] font-normal leading-tight">
                  Account &amp; Profile
                </h2>
                <p className="mt-1 text-sm text-[var(--ink-soft)]">
                  Manage your display name and sync your study preferences with Firebase.
                </p>
              </div>

              <label className="block max-w-md space-y-1.5">
                <span className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ink-faint)]">
                  Display name
                </span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={prefs.displayName}
                    onChange={(e) => setPrefs({ ...prefs, displayName: e.target.value })}
                    placeholder="Your name"
                    maxLength={60}
                    className="flex-1 rounded-full border border-[var(--hairline)] bg-[var(--surface-bg)] px-4 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
                  />
                  <button
                    type="button"
                    onClick={() => persistPrefs(prefs, "Name updated.")}
                    className="cursor-pointer rounded-full bg-[var(--ink)] px-5 py-2 text-sm font-medium text-[var(--page-bg)] transition hover:opacity-90"
                  >
                    Save
                  </button>
                </div>
              </label>

              <div className="overflow-hidden rounded-2xl border border-[var(--hairline)] bg-[var(--surface-bg)]">
                {profileBannerUrl && (
                  <img
                    src={profileBannerUrl}
                    alt="Profile banner"
                    className="h-32 w-full object-cover"
                  />
                )}
                <div className="space-y-4 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt="Profile avatar"
                          className="h-12 w-12 rounded-full border border-[var(--hairline)] object-cover"
                        />
                      ) : (
                        <UserCircleIcon className="h-12 w-12 text-[var(--accent)]" />
                      )}
                      <div>
                        <p className="m-0 text-sm font-semibold text-[var(--ink)]">
                          {prefs.displayName || user.displayName || "Student"}
                        </p>
                        <p className="m-0 text-xs text-[var(--ink-faint)]">{user.email}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <label className="cursor-pointer rounded-full border border-[var(--hairline)] bg-[var(--card-bg)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] hover:border-[var(--accent-border)]">
                        {avatarUrl ? "Change Avatar" : "Add Avatar"}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            handleProfileImage(e, "tee_profile_avatar_v1", setAvatarUrl, "Avatar")
                          }
                          className="hidden"
                        />
                      </label>
                      <label className="cursor-pointer rounded-full border border-[var(--hairline)] bg-[var(--card-bg)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] hover:border-[var(--accent-border)]">
                        {profileBannerUrl ? "Change Banner" : "Add Banner"}
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            handleProfileImage(
                              e,
                              "tee_profile_banner_v1",
                              setProfileBannerUrl,
                              "Banner"
                            )
                          }
                          className="hidden"
                        />
                      </label>
                      {(avatarUrl || profileBannerUrl) && (
                        <button
                          type="button"
                          onClick={() => {
                            setAvatarUrl("");
                            setProfileBannerUrl("");
                            try {
                              window.localStorage.removeItem("tee_profile_avatar_v1");
                              window.localStorage.removeItem("tee_profile_banner_v1");
                              setStatusMsg("Profile images removed.");
                            } catch {}
                          }}
                          className="cursor-pointer rounded-full border border-[var(--hairline)] bg-[var(--card-bg)] px-3 py-1.5 text-xs font-medium text-[var(--rose)] hover:bg-[var(--rose-soft)]"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--hairline)] bg-[var(--card-bg)] px-4 py-2 text-xs font-medium text-[var(--ink)] hover:opacity-80"
                  >
                    <ArrowRightStartOnRectangleIcon className="h-4 w-4" />
                    <span>Sign out</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* APPEARANCE */}
          {panel === "appearance" && (
            <div className="space-y-7">
              <div>
                <h2 className="font-serif-editorial m-0 text-[2rem] font-normal leading-tight">
                  Theme &amp; Customizations
                </h2>
                <p className="mt-1 text-sm text-[var(--ink-soft)]">
                  Pick a theme or let Auto switch between daytime light and evening dark by local time.
                </p>
              </div>

              <div>
                <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ink-faint)]">
                  Time / Theme Mode
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  {themeChoices.map((t) => {
                    const Icon = t.icon;
                    const active = prefs.theme === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => persistPrefs({ ...prefs, theme: t.id }, `Theme set to ${t.label}.`)}
                        className={`flex cursor-pointer flex-col items-start gap-1 rounded-2xl border p-4 text-left transition ${
                          active
                            ? "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-deep)]"
                            : "border-[var(--hairline)] bg-[var(--surface-bg)] text-[var(--ink)]"
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                        <span className="text-sm font-semibold">{t.label}</span>
                        <span className="text-xs text-[var(--ink-faint)]">{t.hint}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ink-faint)]">
                  Accent Color
                </p>
                <div className="flex flex-wrap gap-3">
                  {accentChoices.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => persistPrefs({ ...prefs, accent: a.id }, `Accent set to ${a.label}.`)}
                      className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
                        prefs.accent === a.id
                          ? "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-deep)]"
                          : "border-[var(--hairline)] bg-[var(--surface-bg)] text-[var(--ink)]"
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: a.swatch }}
                      />
                      {a.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--ink-faint)]">
                  Text Size
                </p>
                <div className="flex flex-wrap gap-3">
                  {fontChoices.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => persistPrefs({ ...prefs, fontSize: f.id }, `Text size set to ${f.label}.`)}
                      className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition ${
                        prefs.fontSize === f.id
                          ? "border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-deep)]"
                          : "border-[var(--hairline)] bg-[var(--surface-bg)] text-[var(--ink)]"
                      }`}
                    >
                      {f.label} ({f.sample})
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[var(--hairline)] bg-[var(--surface-bg)] p-4">
                <div>
                  <p className="m-0 text-sm font-semibold text-[var(--ink)]">Drifting Clouds</p>
                  <p className="m-0 text-xs text-[var(--ink-faint)]">
                    Gentle background motion on the hero and scroll edges.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={prefs.cloudMotion}
                  onChange={(e) =>
                    persistPrefs({ ...prefs, cloudMotion: e.target.checked }, "Cloud motion updated.")
                  }
                  className="h-4 w-4 accent-[var(--accent-deep)]"
                />
              </label>
            </div>
          )}

          {/* ACCESSIBILITY */}
          {panel === "accessibility" && (
            <div className="space-y-4">
              <div className="mb-4">
                <h2 className="font-serif-editorial m-0 text-[2rem] font-normal leading-tight">
                  Accessibility
                </h2>
                <p className="mt-1 text-sm text-[var(--ink-soft)]">
                  Adjust contrast, motion, spacing, and keyboard outlines for comfortable studying.
                </p>
              </div>

              {[
                {
                  key: "highContrast" as const,
                  title: "High Contrast Text",
                  desc: "Deepens ink and divider contrast across light and dark modes.",
                },
                {
                  key: "reducedMotion" as const,
                  title: "Reduce Motion",
                  desc: "Turns off drifting clouds and smooth reveal animations.",
                },
                {
                  key: "wideSpacing" as const,
                  title: "Wide Reading Spacing",
                  desc: "Adds extra letter spacing and line height for easier scanning.",
                },
                {
                  key: "focusRings" as const,
                  title: "Strong Keyboard Focus Outlines",
                  desc: "Highlights active buttons and inputs clearly when navigating by Tab.",
                },
              ].map((opt) => (
                <label
                  key={opt.key}
                  className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-[var(--hairline)] bg-[var(--surface-bg)] p-4"
                >
                  <div>
                    <p className="m-0 text-sm font-semibold text-[var(--ink)]">{opt.title}</p>
                    <p className="m-0 text-xs text-[var(--ink-faint)]">{opt.desc}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs[opt.key]}
                    onChange={(e) =>
                      persistPrefs({ ...prefs, [opt.key]: e.target.checked }, `${opt.title} updated.`)
                    }
                    className="h-4 w-4 shrink-0 accent-[var(--accent-deep)]"
                  />
                </label>
              ))}
            </div>
          )}

          {/* AUDIO KEYS (10) */}
          {panel === "keys" && (
            <div className="space-y-5">
              <div>
                <h2 className="font-serif-editorial m-0 text-[2rem] font-normal leading-tight">
                  BYOK Audio Keys (Up to 10)
                </h2>
                <p className="mt-1 text-sm text-[var(--ink-soft)]">
                  Manage up to 10 Google AI Studio TTS keys with automatic quota rotation.
                </p>
              </div>

              <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--hairline)] bg-[var(--sage-soft)] px-4 py-3 text-xs text-[var(--sage)]">
                <ShieldCheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Your keys stay strictly in this browser&apos;s <code>localStorage</code>. They are
                  never stored in Firestore or committed to GitHub.
                </span>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                {slots.map((value, idx) => (
                  <label
                    key={idx}
                    className="flex items-center gap-2.5 rounded-xl border border-[var(--hairline)] bg-[var(--surface-bg)] px-3 py-2"
                  >
                    <span className="min-w-[46px] text-xs font-semibold text-[var(--ink-faint)]">
                      Key {idx + 1}
                    </span>
                    <input
                      type="password"
                      value={value}
                      onChange={(e) => {
                        const next = [...slots];
                        next[idx] = e.target.value;
                        setSlots(next);
                      }}
                      placeholder="AIza..."
                      autoComplete="off"
                      className="w-full border-0 bg-transparent text-xs text-[var(--ink)] outline-none"
                    />
                  </label>
                ))}
              </div>

              <button
                type="button"
                onClick={handleSaveKeys}
                className="cursor-pointer rounded-full bg-[var(--ink)] px-5 py-2 text-sm font-medium text-[var(--page-bg)] hover:opacity-90"
              >
                Save keys locally
              </button>
            </div>
          )}

          {/* STUDY PROGRESS */}
          {panel === "progress" && (
            <div className="space-y-6">
              <div>
                <h2 className="font-serif-editorial m-0 text-[2rem] font-normal leading-tight">
                  Study Progress
                </h2>
                <p className="mt-1 text-sm text-[var(--ink-soft)]">
                  Snapshot of words you have practiced on this device.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface-bg)] p-4">
                  <p className="m-0 text-xs text-[var(--ink-faint)]">Learned</p>
                  <p className="font-serif-editorial m-0 text-3xl text-[var(--ink)]">
                    {stats.learned}
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface-bg)] p-4">
                  <p className="m-0 text-xs text-[var(--ink-faint)]">Weak Words</p>
                  <p className="font-serif-editorial m-0 text-3xl text-[var(--ink)]">
                    {stats.weak}
                  </p>
                </div>
                <div className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface-bg)] p-4">
                  <p className="m-0 text-xs text-[var(--ink-faint)]">Saved</p>
                  <p className="font-serif-editorial m-0 text-3xl text-[var(--ink)]">
                    {stats.saved}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleResetProgress}
                className="cursor-pointer rounded-full border border-[var(--hairline)] bg-[var(--rose-soft)] px-4 py-2 text-xs font-medium text-[var(--rose)] hover:opacity-90"
              >
                Reset local progress
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
