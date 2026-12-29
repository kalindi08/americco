export const dockContacts = {
  phones: [] as { id: string; label: string; tel: string }[],
  whatsapp: null as { tel: string } | null,
};

export type DockActionId =
  "search" | "call" | "whatsapp" | "callback" | "plan" | "support";

export type DockAction = {
  id: DockActionId;
  label: string;
  accent: "navy" | "teal" | "ink";
};

const planned: DockAction[] = [
  { id: "search", label: "Search trips", accent: "teal" },
  { id: "call", label: "Call us", accent: "navy" },
  { id: "whatsapp", label: "WhatsApp Chat", accent: "teal" },
  { id: "callback", label: "Request callback", accent: "navy" },
  { id: "plan", label: "Plan a trip", accent: "teal" },
  { id: "support", label: "Travel support", accent: "ink" },
];

const mobileOrder: DockActionId[] = [
  "search",
  "plan",
  "support",
  "callback",
  "whatsapp",
];
const mobileActions = mobileOrder.map((id) =>
  planned.find((action) => action.id === id)!,
);

export function visibleDockActions(
  _enquiries?: boolean,
  compact = false,
): DockAction[] {
  void _enquiries;
  return compact ? mobileActions : planned;
}

export function hiddenDockReason(id: DockActionId, enquiries: boolean) {
  if (id === "call" && dockContacts.phones.length === 0)
    return "No verified Americco telephone number is published.";
  if (id === "whatsapp" && dockContacts.whatsapp === null)
    return "No verified WhatsApp Business number is published.";
  if (id === "callback" && !enquiries)
    return "Callback requests are switched off while enquiries are disabled.";
  return null;
}

export function dockActionReady(id: DockActionId, enquiries: boolean) {
  return hiddenDockReason(id, enquiries) === null;
}
