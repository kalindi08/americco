"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function HomeLink({ children }: { children: ReactNode }) {
  const home = usePathname() === "/";
  return (
    <Link
      href={home ? "#home" : "/"}
      prefetch={false}
      onNavigate={(event) => {
        if (!home) return;
        event.preventDefault();
        document.getElementById("home")?.focus({ preventScroll: true });
        window.scrollTo({
          top: 0,
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        });
      }}
    >
      {children}
    </Link>
  );
}
