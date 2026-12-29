import type { ReactNode } from "react";

// Vendored from React Bits Fade Content. The stock wrapper uses GSAP,
// ScrollTrigger and an inline visibility style, which this storefront cannot
// take: the lockfile stays unchanged and style-src is nonce-only. Dialog
// banners fade in on mount with CSS instead.

export default function FadeContent({
  children,
  className = "",
}: {
  children?: ReactNode;
  className?: string;
  blur?: boolean;
  duration?: number;
  trigger?: "scroll" | "mount";
}) {
  return (
    <div
      className={["fade-content", "motion-fade-in", "is-in", className]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </div>
  );
}
