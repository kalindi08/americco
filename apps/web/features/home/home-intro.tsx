"use client";

import { ArrowRight } from "lucide-react";
import artwork from "./americco-holidays.webp";
import compact from "./compact/americco-holidays.webp";
import "./home-intro.css";

const greetings = [
  ["en", "Hello"],
  ["hi", "नमस्ते"],
  ["he", "שלום"],
  ["ar", "مرحباً"],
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
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches || location.hash) return;
    const image = dialog.querySelector("img");
    const close = () => dialog.close();
    dialog.showModal();
    const timeout = setTimeout(close, 4000);
    // Keep the same animation clock even when a mobile connection stalls.
    // A late decode must never restart the reveal or cover a greeting.
    const start = (mode) => {
      if (!dialog.open || dialog.hasAttribute("data-playing")) return;
      dialog.dataset.playing = mode;
    };
    const stall = setTimeout(() => start("fallback"), 500);
    motion.addEventListener("change", close);
    window.addEventListener("pagehide", close);
    dialog.addEventListener("animationend", event => {
      if (event.animationName === "intro-lift") close();
    });
    dialog.addEventListener("close", () => {
      clearTimeout(timeout);
      clearTimeout(stall);
      motion.removeEventListener("change", close);
      window.removeEventListener("pagehide", close);
    }, { once: true });
    image.src = matchMedia("(max-width: 639px), (max-height: 500px)").matches
      ? image.dataset.compact
      : image.dataset.src;
    image.decode().then(() => {
      clearTimeout(stall);
      start("artwork");
    }, () => {
      if (!dialog.hasAttribute("data-playing")) close();
    });
  } catch {
    dialog.close?.();
  }
})();`;

// Follow the sweep under the landmarks, then the two peaks toward the plane.
const flight =
  "M1340 680 C1330 570 560 955 270 750 C30 570 197 135 482 134 C655 131 750 202 855 294 Q912 236 975 197 Q1026 230 1070 281 Q1170 182 1340 145";

export function HomeIntro({ nonce }: { nonce?: string }) {
  return (
    <>
      <dialog
        className="home-intro"
        aria-label="Welcome to Americco Holidays"
        suppressHydrationWarning
      >
        <div className="intro-curtain">
          <div className="intro-paper" aria-hidden="true">
            <div className="intro-art">
              <picture>
                <img
                  data-src={artwork.src}
                  data-compact={compact.src}
                  width={artwork.width}
                  height={artwork.height}
                  suppressHydrationWarning
                  alt=""
                  fetchPriority="high"
                />
              </picture>
              <span className="intro-wordmark">Americco Holidays</span>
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
                dir={lang === "he" || lang === "ar" ? "rtl" : "ltr"}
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
