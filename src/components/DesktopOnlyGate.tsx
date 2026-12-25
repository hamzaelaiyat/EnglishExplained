"use client";

import { useEffect, useState, type ReactNode } from "react";

function isMobileDevice(): boolean {
  if (typeof window === "undefined") return false;
  const ua = navigator.userAgent || "";
  const mobileUa = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  const narrowScreen = window.innerWidth < 768;
  return mobileUa || narrowScreen;
}

export function DesktopOnlyGate({ children }: { children: ReactNode }) {
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    const check = () => setBlocked(isMobileDevice());
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  if (blocked) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--page-bg)] px-6 text-center text-[var(--ink)]">
        <div className="max-w-sm rounded-2xl border border-[var(--hairline)] bg-[var(--card-bg)] p-8 shadow-sm">
          <h1 className="font-serif-editorial mb-3 text-2xl font-semibold">
            Desktop Only
          </h1>
          <p className="text-sm leading-relaxed text-[var(--ink-soft)]">
            This study guide is not available on phones. Please open it on a
            laptop or desktop computer.
          </p>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
