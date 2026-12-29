"use client";

import { PlanAction } from "@/features/plan/plan-action";
import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import type { FooterColumn } from "./nav";

function NavLink({ name, href }: { name: string; href: string }) {
  if (name === "Plan a trip")
    return <PlanAction className="plan-compact" href={href} />;
  return (
    <Link prefetch={false} href={href} className="footer-nav-link">
      <span>{name}</span>
      <ArrowUpRight size={14} aria-hidden="true" />
    </Link>
  );
}

export function FooterNavColumns({ columns }: { columns: FooterColumn[] }) {
  const labelId = useId();
  const [open, setOpen] = useState<string | null>(columns[0]?.id ?? null);
  return (
    <nav className="footer-columns" aria-label="Footer">
      {columns.map((column) => {
        const expanded = open === column.id;
        const panelId = `${labelId}-${column.id}`;
        return (
          <div key={column.id} className="footer-column">
            <h2 className="footer-column-heading">
              <button
                type="button"
                className="footer-column-toggle"
                aria-expanded={expanded}
                aria-controls={panelId}
                onClick={() =>
                  setOpen((current) =>
                    current === column.id ? null : column.id,
                  )
                }
              >
                {column.title}
                <ChevronDown size={18} aria-hidden="true" />
              </button>
              <span className="footer-column-title">{column.title}</span>
            </h2>
            <div
              id={panelId}
              className={
                expanded ? "footer-column-panel is-open" : "footer-column-panel"
              }
            >
              <ul>
                {column.links.map((link) => (
                  <li key={link.name}>
                    <NavLink {...link} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );
      })}
    </nav>
  );
}
