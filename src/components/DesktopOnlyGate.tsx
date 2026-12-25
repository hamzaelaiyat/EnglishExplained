"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

function isMobileDevice(): boolean {
  if (typeof window === "undefined") return false;
  const ua = navigator.userAgent || "";
  const mobileUa = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  const narrowScreen = window.innerWidth < 768;
  return mobileUa || narrowScreen;
}

export function DesktopOnlyGate({ children }: { children: ReactNode }) {
  const [blocked, setBlocked] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const check = () =>
      setBlocked(isMobileDevice() && pathname !== "/mobile");
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [pathname]);

  if (blocked) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--page-bg)] px-6 text-center text-[var(--ink)]">
        <div className="max-w-sm rounded-2xl border border-[var(--hairline)] bg-[var(--card-bg)] p-8 shadow-sm">
          <h1 className="font-serif-editorial mb-3 text-2xl font-semibold">
            Desktop Only
          </h1>
          <p className="text-sm leading-relaxed text-[var(--ink-soft)]">
            The interactive study guide is designed for computers. You can
            still read the study material in the static phone-friendly version.
          </p>
          <Link
            href="/mobile"
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--accent-deep)] px-5 text-sm font-semibold text-white no-underline"
          >
            Open the static study guide
          </Link>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
