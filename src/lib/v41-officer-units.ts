import { useSyncExternalStore } from "react";
import { UNITS, type Unit } from "@/lib/tenancy-data";

const LS_PICK = "tempo:v41:po-unit";
export const V41_PO_UNIT_CHANGED = "tempo:v41:po-unit-changed";

const BRANDS = [
  "Aloha Poke", "Amber Lane", "Bakery Cuisine", "Bee Hoon House", "Blue Orchid Gifts",
  "Bolt Electronics", "Bread Street", "Café Maya", "Canopy Books", "Changi Florist",
  "Chocolate Story", "City Optics", "Coastal Kitchen", "Crystal Jade Lite", "Dim Sum Den",
  "Dragon Noodle Bar", "Duty Free Lane", "Eastern Spice", "Echo Audio", "Fern & Kettle",
  "Fortune Wok", "Garden Juice Co.", "Golden Fish Soup", "Green Leaf Salads", "Harbour Bites",
  "Heritage Kopitiam", "Island Gelato", "Jade Pearl Tea", "Kaya Toast Corner", "Kopi & Co.",
  "Laksa Lab", "Lantern Gifts", "Lion City Sweets", "Lotus Wellness", "Mango Tree",
  "Marina Bags", "Merlion Souvenirs", "Monsoon Coffee", "Nasi Lemak Express", "Noodle Story",
  "Ocean Watch Co.", "Orchid Beauty", "Pandan Bakehouse", "Pearl River Dumplings", "Pepper Lunch Go",
  "Peranakan Pantry", "Raffles Fashion", "Red Dot Tech", "Rice Bowl Republic", "Rojak Republic",
  "Saffron Grill", "Sakura Ramen", "Satay Street", "Silk Road Travel", "Skyline Sunglasses",
  "Spice Junction", "Straits Chocolatier", "Sunrise Pharmacy", "Tea Garden", "Tiger Toys",
  "Travel Essentials", "Urban Sneakers", "Wanderlust Luggage", "Wild Honey Café", "Zen Spa Express",
];

function seeded(n: number) {
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function buildUnits(): Unit[] {
  const out: Unit[] = [...UNITS];
  const taken = new Set(UNITS.map((row) => row.unitNo));
  const terminals = ["T1", "T2", "T3", "T4"] as const;
  let n = 0;
  for (const brand of BRANDS) {
    const count = 6 + Math.floor(seeded(n) * 5);
    for (let i = 0; i < count; i += 1) {
      n += 1;
      const terminal = terminals[Math.floor(seeded(n * 3) * terminals.length)];
      const zone = seeded(n * 5) < 0.82 ? "Airside" : "Landside";
      const tenancyType = /café|coffee|kitchen|bakery|bake|noodle|wok|soup|ramen|grill|satay|dim sum|dumpling|laksa|poke|tea|kopi|toast|juice|gelato|sweets|bites|lemak|rojak|rice|spice|pepper|salads|pantry|bee hoon|honey|kopitiam|mango|bread|chocolat|saffron/i.test(brand)
        ? "F&B"
        : "Retail";
      let unitNo = "";
      for (let tries = 0; !unitNo || taken.has(unitNo); tries += 1) {
        const num = String(10 + Math.floor(seeded(n * 7 + tries) * 380)).padStart(3, "0");
        unitNo = `${terminal}-${zone === "Airside" ? "AS" : "LS"}-${num}`;
      }
      taken.add(unitNo);
      out.push({
        id: `po-${n}`,
        unitNo,
        terminal,
        zone,
        tenancyType,
        company: `${brand} Pte Ltd`,
      });
    }
  }
  return out;
}

export const V41_OFFICER_UNITS: Unit[] = buildUnits().sort(
  (a, b) =>
    v41TenantName(a).localeCompare(v41TenantName(b)) || a.unitNo.localeCompare(b.unitNo),
);

export function v41TenantName(unit: Unit) {
  return unit.company.replace(/\s+Pte Ltd$/i, "");
}

export function v41UnitLabel(unit: Unit) {
  return `${v41TenantName(unit)} · ${unit.unitNo}`;
}

function unitById(id: string | null) {
  return id ? (V41_OFFICER_UNITS.find((row) => row.id === id) ?? null) : null;
}

function emit() {
  window.dispatchEvent(new Event(V41_PO_UNIT_CHANGED));
}

function subscribe(onChange: () => void) {
  window.addEventListener(V41_PO_UNIT_CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(V41_PO_UNIT_CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function readSession(key: string) {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

/** The unit picked in the Tenancy For field. Null means All units. Kept for the session. */
export function useV41OfficerUnit() {
  const id = useSyncExternalStore(subscribe, () => readSession(LS_PICK));
  return unitById(id);
}

export function pickV41OfficerUnit(unit: Unit) {
  try {
    window.sessionStorage.setItem(LS_PICK, unit.id);
  } catch {
    /* ignore */
  }
  emit();
}

export function clearV41OfficerUnit() {
  try {
    window.sessionStorage.removeItem(LS_PICK);
  } catch {
    /* ignore */
  }
  emit();
}
