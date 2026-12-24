"use client";

import { useLayoutEffect, useRef, type MouseEvent } from "react";

const stackedQuery = "(max-width: 1023px)";

export type TermsContentsItem = {
  id: string;
  title: string;
};

export function TermsContents({ items }: { items: TermsContentsItem[] }) {
  const panel = useRef<HTMLDetailsElement>(null);

  useLayoutEffect(() => {
    const media = window.matchMedia(stackedQuery);
    const sync = () => {
      if (panel.current) panel.current.open = !media.matches;
    };
    const scrollToHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      document.getElementById(id)?.scrollIntoView({ block: "start" });
    };
    sync();
    scrollToHash();
    media.addEventListener("change", sync);
    window.addEventListener("hashchange", scrollToHash);
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("hashchange", scrollToHash);
    };
  }, []);

  function jump(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    if (window.matchMedia(stackedQuery).matches && panel.current) {
      panel.current.open = false;
    }
    if (location.hash !== `#${id}`) {
      history.pushState(null, "", `#${id}`);
    }
    target.scrollIntoView({ block: "start" });
    target.focus({ preventScroll: true });
  }

  return (
    <nav className="legal-contents" aria-label="Contents">
      <h2 className="legal-contents-heading">Contents</h2>
      <details ref={panel} className="legal-contents-panel">
        <summary>Contents</summary>
        <ol>
          {items.map((item) => (
            <li key={item.id}>
              <a href={`#${item.id}`} onClick={(event) => jump(event, item.id)}>
                {item.title}
              </a>
            </li>
          ))}
        </ol>
      </details>
    </nav>
  );
}
