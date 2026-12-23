import type { ReactNode } from "react";
import { PageHeader, type Section } from "../catalog/page-header";
import { Unavailable } from "../catalog/states";
import { SiteFooter } from "../home/footer";

export function Shell({
  children,
  skip = "Skip to details",
  current,
}: {
  children: ReactNode;
  skip?: string;
  current?: Section;
}) {
  return (
    <div className="homepage catalog-page">
      <a className="skip-link" href="#details">
        {skip}
      </a>
      <PageHeader current={current} />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}

export function UnavailablePage({
  title,
  retry,
  bare = false,
}: {
  title: string;
  retry: string;
  bare?: boolean;
}) {
  const body = (
    <>
      <div className="page-band">
        <div className="container-page">
          <h1>{title}</h1>
        </div>
      </div>
      <div id="details" tabIndex={-1} className="container-page catalog-body">
        <Unavailable retry={retry} />
      </div>
    </>
  );
  return bare ? body : <Shell>{body}</Shell>;
}
