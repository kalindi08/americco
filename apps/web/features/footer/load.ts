import "server-only";
import { cache } from "react";
import { listPackages } from "@/lib/api/catalog";
import { listCategories, listOffices } from "@/lib/api/destinations";
import { buildFooterNav, fallbackFooterNav, type FooterNav } from "./nav";

export const loadFooterNav = cache(async (): Promise<FooterNav> => {
  const [packages, categories, offices] = await Promise.all([
    listPackages(
      {
        country: "",
        style: "",
        length: "",
        page: 1,
      },
      24,
    ),
    listCategories(),
    listOffices(),
  ]);
  if (packages.state !== "ok") return fallbackFooterNav();
  return buildFooterNav({
    packages: packages.data.items,
    categories: categories.state === "ok" ? categories.data : [],
    offices: offices.state === "ok" ? offices.data : [],
  });
});
