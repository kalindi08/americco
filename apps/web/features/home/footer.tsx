import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Brand } from "./brand";
import { Photo } from "./photography";

export function SiteFooter({ home = false }: { home?: boolean }) {
  const page = home ? "" : "/";
  const columns: { title: string; links: [string, string][] }[] = [
    {
      title: "Plan",
      links: [
        ["Trip planner", home ? "#home" : "/"],
        ["Flight search", "/flights"],
      ],
    },
    {
      title: "Explore",
      links: [
        ["Destinations", "/destinations"],
        ["Holiday packages", "/holidays"],
        ["Our offices", "/our-offices"],
        ["Travel guide", `${page}#guide`],
      ],
    },
    {
      title: "Company",
      links: [
        ["About", "/about"],
        ["Contact", "/contact"],
        ["Help", "/help"],
        ["Terms and conditions", "/terms"],
        ["Customize a holiday", "/customize"],
      ],
    },
  ];
  if (process.env.APP_ENV !== "production")
    columns.push({
      title: "Preview",
      links: [["Connection check", "/foundation"]],
    });
  return (
    <footer className="site-footer">
      <section className="footer-invite" aria-labelledby="footer-invite">
        <div className="footer-photo">
          <Photo name="mountains" lazy />
        </div>
        <div className="container-page footer-invite-copy">
          <h2 id="footer-invite">Plan your next journey</h2>
          <p>
            Map a route or shortlist a sample holiday. Nothing is booked in this
            preview.
          </p>
          <Link
            prefetch={false}
            href={home ? "#home" : "/"}
            className="footer-action"
          >
            Plan a trip <ArrowRight size={18} />
          </Link>
        </div>
      </section>
      <div className="footer-body">
        <div className="footer-photo">
          <Photo name="islands" lazy />
        </div>
        <div className="container-page footer-grid">
          <div className="footer-brand">
            <Link prefetch={false} href={home ? "#home" : "/"}>
              <Brand />
            </Link>
            <p>Flights and handpicked holidays for travellers from India</p>
          </div>
          <nav className="footer-links" aria-label="Footer">
            {columns.map(({ title, links }) => (
              <div key={title}>
                <h2>{title}</h2>
                <ul>
                  {links.map(([name, href]) => (
                    <li key={name}>
                      <Link prefetch={false} href={href}>
                        {name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="container-page footer-bar">
          <p>© {new Date().getFullYear()} Americco Holidays</p>
          <p>Preview · Booking disabled · Nothing is sent to FastMyTrip</p>
        </div>
      </div>
    </footer>
  );
}
