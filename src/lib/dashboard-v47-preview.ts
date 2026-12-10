const STORAGE_KEY = "tempo:v47-dash-empty";
export const V47_DASH_EVENT = "tempo:v47-dash";

/** Preview switches for the v47 home cards. The stored lists stay as they are. */
export type V47DashEmpty = "filled" | "projects" | "documents" | "both";

export const V47_DASH_EMPTY: { id: V47DashEmpty; label: string }[] = [
  { id: "filled", label: "Dashboard · sections filled" },
  { id: "projects", label: "Dashboard · no project" },
  { id: "documents", label: "Dashboard · no recent documents" },
  { id: "both", label: "Dashboard · both sections empty" },
];

const IDS = new Set(V47_DASH_EMPTY.map((screen) => screen.id));

export function readV47DashEmpty(): V47DashEmpty {
  try {
    const stored = window.sessionStorage.getItem(STORAGE_KEY) ?? "";
    if (IDS.has(stored as V47DashEmpty)) return stored as V47DashEmpty;
  } catch {
    /* ignore */
  }
  return "filled";
}

export function writeV47DashEmpty(id: V47DashEmpty) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, id);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(V47_DASH_EVENT));
}
