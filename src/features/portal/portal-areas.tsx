import Link from "next/link";
import { ArrowUpRight, BookCheck, Coins, Megaphone, MessagesSquare, TicketPercent, Wallet } from "lucide-react";
import type { ToolCatalogueItem, ToolLink } from "@/features/tools/directory";
import type { PortalModule } from "./model";
import styles from "./portal.module.css";

export const commercialAreas = ["Social", "Marketing", "Publicidad"] as const;
export type CommercialArea = (typeof commercialAreas)[number];
const commercialIcons = { Social: MessagesSquare, Marketing: Megaphone, Publicidad: TicketPercent };

function commercialArea(item: ToolCatalogueItem): CommercialArea | null {
  if (item.id === "LINK-244") return "Marketing";
  if (item.kind !== "directory") return null;
  const words = [item.category, item.provider, item.name].join(" ").normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (/\b(publicidad|ads|advertising|adwords|paid media)\b/.test(words)) return "Publicidad";
  if (/\b(redes sociales|social|facebook|instagram|tiktok|threads|pinterest|linkedin)\b/.test(words)) return "Social";
  if (/\b(marketing|mercadeo|seo|reputacion|google hotels|google business profile)\b/.test(words)) return "Marketing";
  return null;
}

export function directoryByArea(items: ToolCatalogueItem[]) {
  const result: Record<CommercialArea, ToolCatalogueItem[]> = { Social: [], Marketing: [], Publicidad: [] };
  for (const item of items) {
    const area = commercialArea(item);
    if (area) result[area].push(item);
  }
  return result;
}

export function PortalAreas({ links, finance, bookingAssist, areas, openArea }: {
  links: ToolLink[]; finance?: PortalModule; bookingAssist: boolean;
  areas: ReturnType<typeof directoryByArea>; openArea: (area: CommercialArea) => void;
}) {
  const alegra = links.find(link => link.id === "PORTAL-ALEGRA");
  const available = commercialAreas.filter(area => areas[area].length > 0);
  if (!alegra && !finance?.href && !bookingAssist && !available.length) return null;
  return <nav className={styles.areaNav} aria-label="Áreas disponibles para mi perfil">
    {alegra ? <a data-area="money" href={alegra.url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer"><BookCheck size={16} aria-hidden="true" />Alegra<ArrowUpRight size={14} aria-hidden="true" /><span className={styles.srOnly}> · abre otra pestaña</span></a> : null}
    {finance?.href ? <Link data-area="money" href={finance.href} prefetch={false}><Wallet size={16} aria-hidden="true" />Finanzas</Link> : null}
    {bookingAssist ? <Link data-area="operations" href="/booking-assist" prefetch={false}><Coins size={16} aria-hidden="true" />Preparar consulta de precios</Link> : null}
    {available.map(area => {
      const Icon = commercialIcons[area];
      return <button key={area} data-area={area} type="button" onClick={() => openArea(area)}><Icon size={16} aria-hidden="true" />{area}</button>;
    })}
  </nav>;
}
