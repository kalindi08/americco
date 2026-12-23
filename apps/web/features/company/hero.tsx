import type { ReactNode } from "react";
import { Photo, type Photograph } from "@/features/home/photography";

export function CompanyHero({
  title,
  lede,
  photo,
  eyebrow,
  children,
}: {
  title: string;
  lede: string;
  photo: Photograph;
  eyebrow?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="company-hero">
      <div className="company-hero-photo">
        <Photo name={photo} priority sizes="100vw" />
      </div>
      <div className="container-page company-hero-copy">
        {eyebrow}
        <h1>{title}</h1>
        <p className="lede">{lede}</p>
        {children}
      </div>
    </div>
  );
}
