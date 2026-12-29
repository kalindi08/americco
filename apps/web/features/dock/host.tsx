import { PlanStyles } from "@/features/plan/styles";
import { connection } from "next/server";
import "@/app/home.css";
import "@/app/catalog.css";
import "@/app/dock.css";
import { loadDockCatalog } from "./actions";
import { TravelActionDock } from "./travel-action-dock";

export async function TravelDockHost() {
  await connection();
  const catalog = await loadDockCatalog();
  return <TravelActionDock planStyles={<PlanStyles />} catalog={catalog} />;
}
