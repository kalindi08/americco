import Link from "next/link";
import { Menu } from "lucide-react";
import { Brand } from "../home/brand";

const links = [
  ["Destinations", "/destinations"],
  ["Holiday packages", "/holidays"],
  ["Flight search", "/flights"],
] as const;
export type Section = (typeof links)[number][1];

export function PageHeader({ current }: { current?: Section }) {
  const items = links.map(([name, href]) => (
    <Link
      key={href}
      href={href}
      prefetch={false}
      aria-current={current === href ? "page" : undefined}
    >
      {name}
    </Link>
  ));
  return (
    <header className="site-header">
      <div className="container-page header-inner">
        <Link href="/" prefetch={false}>
          <Brand />
        </Link>
        <nav className="page-nav" aria-label="Main">
          {items}
        </nav>
        <details className="page-menu">
          <summary className="icon-control" aria-label="Menu">
            <Menu size={18} />
          </summary>
          <nav aria-label="Mobile">{items}</nav>
        </details>
      </div>
    </header>
  );
}
