"use client";

import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { animate } from "motion/mini";
import artwork from "./americco-holidays.webp";
import "./home-intro.css";

const greetings = [
  ["en", "Hello"],
  ["hi", "नमस्ते"],
  ["he", "שלום"],
  ["zh-Hans", "你好"],
  ["sw", "Habari"],
] as const;

// Runs during HTML parsing, before the first paint. A closed dialog costs
// repeat visitors no image request. Native skip and the deadline work even
// if the client bundle never arrives.
const openIntro = `(() => {
  const dialog = document.currentScript.previousElementSibling;
  try {
    const key = "americco.intro";
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "seen");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || location.hash) return;
    const image = dialog.querySelector("img");
    image.onload = () => { image.dataset.loaded = ""; };
    image.onerror = () => dialog.close();
    image.src = image.dataset.src;
    dialog.showModal();
    const timeout = setTimeout(() => dialog.close(), 4000);
    const stall = setTimeout(() => {
      if (!image.complete) dialog.close();
    }, 1000);
    dialog.addEventListener("close", () => {
      clearTimeout(timeout);
      clearTimeout(stall);
    }, { once: true });
  } catch {
    dialog.close?.();
  }
})();`;

// Follow the sweep under the landmarks, then the two peaks toward the plane.
const flight =
  "M1340 680 C1330 570 560 955 270 750 C30 570 197 135 482 134 C655 131 750 202 855 294 Q912 236 975 197 Q1026 230 1070 281 Q1170 182 1340 145";

export function HomeIntro({ nonce }: { nonce?: string }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog?.open) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const close = () => dialog.close();
    const animations: ReturnType<typeof animate>[] = [];
    let cancelled = false;
    const stop = () => {
      cancelled = true;
      animations.forEach((animation) => animation.cancel());
      motion.removeEventListener("change", close);
      window.removeEventListener("pagehide", close);
      dialog.removeEventListener("close", stop);
    };
    dialog.addEventListener("close", stop);
    motion.addEventListener("change", close);
    window.addEventListener("pagehide", close);

    async function play(root: HTMLDialogElement) {
      await root.querySelector("img")!.decode();
      if (cancelled || !root.open) return;
      // The CSS reveal and greetings start before hydration. Read their
      // timeline so a slower device can join the sequence without replaying it.
      const paper = root.querySelector(".intro-paper")!;
      // A finished CSS animation clamps currentTime at its last frame.
      const start = paper.getAnimations()[0]?.startTime;
      const elapsed =
        start == null ? 0 : (performance.now() - Number(start)) / 1000;
      if (motion.matches || elapsed > 2.6) return close();
      const welcome = Math.max(0, 2.16 - elapsed);
      animations.push(
        animate(
          root.querySelector(".intro-welcome")!,
          {
            opacity: [0, 1],
            transform: ["translateY(12px)", "translateY(0)"],
          },
          { delay: welcome, duration: 0.22, ease: "easeOut" },
        ),
      );
      const lift = animate(
        root.querySelector(".intro-curtain")!,
        {
          transform: ["translateY(0)", "translateY(-120%)"],
        },
        { delay: welcome + 0.6, duration: 0.54, ease: [0.76, 0, 0.24, 1] },
      );
      animations.push(lift);
      await lift.finished;
      if (!cancelled) close();
    }
    play(dialog).catch(() => {
      if (!cancelled) close();
    });
    return stop;
  }, []);

  return (
    <>
      <dialog
        className="home-intro"
        ref={ref}
        aria-label="Welcome to Americco Holidays"
        suppressHydrationWarning
      >
        <div className="intro-curtain">
          <div className="intro-paper" aria-hidden="true">
            <div className="intro-art">
              <picture>
                <img
                  data-src={artwork.src}
                  width={artwork.width}
                  height={artwork.height}
                  suppressHydrationWarning
                  alt=""
                  fetchPriority="high"
                />
              </picture>
              <svg viewBox="0 0 1536 1024" fill="none" strokeLinecap="round">
                <path
                  d={flight}
                  pathLength="1"
                  stroke="#005969"
                  strokeWidth="10"
                />
                <path
                  d={flight}
                  pathLength="1"
                  stroke="#e49a0a"
                  strokeWidth="8"
                />
                <path
                  d={flight}
                  pathLength="1"
                  stroke="#e49a0a"
                  strokeWidth="24"
                />
              </svg>
            </div>
          </div>
          <div aria-hidden="true">
            {greetings.map(([lang, word]) => (
              <span
                key={lang}
                className="intro-greeting"
                lang={lang}
                dir={lang === "he" ? "rtl" : "ltr"}
              >
                {word}
              </span>
            ))}
            <span className="intro-welcome">Welcome to Americco Holidays</span>
          </div>
          <form method="dialog">
            <button type="submit">
              Skip intro <ArrowRight size={16} aria-hidden="true" />
            </button>
          </form>
        </div>
      </dialog>
      <script nonce={nonce} dangerouslySetInnerHTML={{ __html: openIntro }} />
    </>
  );
}
