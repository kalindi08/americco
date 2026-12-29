"use client";

import Link from "next/link";
import "./interior.css";
import { BackHost } from "../nav/back-host";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Brand } from "../home/brand";
import { prefersReducedMotion } from "@/features/motion";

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
  const timer = useRef(0);
  useEffect(() => {
    const node = menu.current;
    if (!node) return;
    window.clearTimeout(timer.current);
    node.open = false;
    delete node.dataset.leaving;
    function closeMenu() {
      if (!node?.open) return;
      if (prefersReducedMotion() || node.dataset.leaving === "true") {
        node.open = false;
        delete node.dataset.leaving;
        return;
      }
      node.dataset.leaving = "true";
      timer.current = window.setTimeout(() => {
        node.open = false;
        delete node.dataset.leaving;
      }, 220);
    }
    function outside(e: Event) {
      if (node?.open && e.target instanceof Node && !node.contains(e.target))
        closeMenu();
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape" && node?.open) {
        closeMenu();
        node.querySelector("summary")?.focus();
      }
    }
    function summary(e: Event) {
      if (!node?.open) return;
      e.preventDefault();
      closeMenu();
    }
    const trigger = node.querySelector("summary");
    trigger?.addEventListener("click", summary);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    node.addEventListener("motion-close", closeMenu);
    return () => {
      window.clearTimeout(timer.current);
      trigger?.removeEventListener("click", summary);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
      node.removeEventListener("motion-close", closeMenu);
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
    <>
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
                  menu.current.dispatchEvent(new Event("motion-close"));
              }}
            >
              {items}
              {action}
            </nav>
          </details>
        </div>
      </header>
      <BackHost />
    </>
  );
}
