"use client";

import Link from "next/link";
import "./interior.css";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Brand } from "../home/brand";

const links = [
  ["Home", "/"],
  ["Destinations", "/destinations"],
  ["Holiday packages", "/holidays"],
  ["Travel guide", "/#guide"],
  ["Experiences", "/experiences"],
  ["Flight search", "/flights"],
  ["Contact", "/contact"],
] as const;
export type Section = (typeof links)[number][1];

export function PageHeader({ current }: { current?: Section }) {
  const path = usePathname();
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const node = menu.current;
    if (!node) return;
    node.open = false;
    function outside(e: Event) {
      if (node?.open && e.target instanceof Node && !node.contains(e.target))
        node.open = false;
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape" && node?.open) {
        node.open = false;
        node.querySelector("summary")?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [path]);
  const items = links.map(([name, href]) => (
    <Link
      key={href}
      href={href}
      prefetch={false}
      aria-current={
        current === href || path === href || path.startsWith(href + "/")
          ? "page"
          : undefined
      }
    >
      {current === "/flights" && href === "/" ? "Trip planner" : name}
    </Link>
  ));
  const action = (
    <Link
      className="plan-link"
      prefetch={false}
      href={path === "/customize" ? "/help" : "/customize"}
    >
      {path === "/customize" ? "Get help" : "Tailor a trip"}
      <ArrowUpRight size={16} aria-hidden="true" />
    </Link>
  );
  return (
    <header className="site-header inner-masthead">
      <div className="container-page header-inner">
        <Link href="/" prefetch={false}>
          <Brand />
        </Link>
        <nav className="page-nav" aria-label="Main">
          {items}
          {action}
        </nav>
        <details ref={menu} className="page-menu">
          <summary className="icon-control" aria-label="Menu">
            <Menu size={21} />
            <X size={21} />
          </summary>
          <nav
            aria-label="Mobile"
            onClick={(event) => {
              if (
                event.target instanceof Element &&
                event.target.closest("a") &&
                menu.current
              )
                menu.current.open = false;
            }}
          >
            {items}
            {action}
          </nav>
        </details>
      </div>
    </header>
  );
}
