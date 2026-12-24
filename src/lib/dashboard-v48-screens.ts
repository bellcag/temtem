import type { Role } from "@/lib/app-state";
import { V37_STATUS } from "@/lib/process-v37";

const STORAGE_KEY = "tempo:v48-dash-screen";
export const V48_DASH_EVENT = "tempo:v48-dash";

export type V48DashScreen = {
  id: string;
  label: string;
  role: Role;
  /**
   * A real ongoing project with this status is shown first.
   * The count stays the Ongoing list the Projects module opens.
   * Never a painted title: a row here has to be a project in that list.
   */
  focus: string | null;
  ask: string;
  frame: "desktop" | "mobile";
  open: "none" | "journey" | "menu";
};

export const V48_DASH_SCREENS: V48DashScreen[] = [
  { id: "officer", label: "Dashboard · project officer", role: "officer", focus: null, ask: "", frame: "desktop", open: "none" },
  { id: "tenant", label: "Dashboard · tenant", role: "tenant", focus: null, ask: "", frame: "desktop", open: "none" },
  { id: "contractor", label: "Dashboard · contractor", role: "contractor", focus: null, ask: "", frame: "desktop", open: "none" },
  { id: "question-typed", label: "Dashboard · question typed", role: "officer", focus: null, ask: "What permits do I need for a fit-out?", frame: "desktop", open: "none" },
  { id: "several-projects", label: "Dashboard · several projects", role: "officer", focus: null, ask: "", frame: "desktop", open: "none" },
  { id: "no-project", label: "Dashboard · no project", role: "officer", focus: null, ask: "", frame: "desktop", open: "none" },
  { id: "status-new", label: "Dashboard · New", role: "officer", focus: V37_STATUS.new, ask: "", frame: "desktop", open: "none" },
  { id: "status-scoping", label: "Dashboard · Filling Scope of Work", role: "officer", focus: V37_STATUS.scoping, ask: "", frame: "desktop", open: "none" },
  { id: "status-draft", label: "Dashboard · Screening in Draft", role: "officer", focus: V37_STATUS.draft, ask: "", frame: "desktop", open: "none" },
  { id: "status-running", label: "Dashboard · Screening in Progress", role: "officer", focus: V37_STATUS.running, ask: "", frame: "desktop", open: "none" },
  { id: "status-passed", label: "Dashboard · Screening Passed", role: "officer", focus: V37_STATUS.passed, ask: "", frame: "desktop", open: "none" },
  { id: "status-failed", label: "Dashboard · Screening Failed", role: "officer", focus: V37_STATUS.failed, ask: "", frame: "desktop", open: "none" },
  { id: "status-error", label: "Dashboard · Screening Error", role: "officer", focus: V37_STATUS.error, ask: "", frame: "desktop", open: "none" },
  { id: "no-documents", label: "Dashboard · no recent documents", role: "officer", focus: null, ask: "", frame: "desktop", open: "none" },
  { id: "not-shared", label: "Dashboard · document not shared", role: "officer", focus: null, ask: "", frame: "desktop", open: "none" },
  { id: "mobile", label: "Dashboard · mobile", role: "officer", focus: null, ask: "", frame: "mobile", open: "none" },
  { id: "mobile-menu", label: "Dashboard · mobile menu", role: "officer", focus: null, ask: "", frame: "mobile", open: "menu" },
  { id: "journey-menu", label: "Dashboard · Tenancy Journey menu", role: "officer", focus: null, ask: "", frame: "desktop", open: "journey" },
];

const BY_ID = new Map(V48_DASH_SCREENS.map((screen) => [screen.id, screen]));
const V50_STORAGE_KEY = "tempo:v50-dash-screen";
const V55_STORAGE_KEY = "tempo:v55-dash-screen";

function dashIdFrom(state: unknown) {
  return state && typeof state === "object" && "dash" in state
    ? String((state as { dash?: unknown }).dash ?? "")
    : "";
}

function readStored(key: string) {
  try {
    return window.sessionStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

export function writeV48DashScreen(id: string) {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, id);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(V48_DASH_EVENT));
}

export function v48DashFrom(state: unknown): V48DashScreen {
  const fromState = dashIdFrom(state);
  return BY_ID.get(fromState) ?? BY_ID.get(readStored(STORAGE_KEY)) ?? V48_DASH_SCREENS[0];
}

/** v50 account menu. A chosen screen stays on this cut. Nothing is chosen until the menu sets one. */
export function writeV50DashScreen(id: string) {
  try {
    window.sessionStorage.setItem(V50_STORAGE_KEY, id);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(V48_DASH_EVENT));
}

export function v50DashFrom(state: unknown): V48DashScreen | null {
  return BY_ID.get(dashIdFrom(state)) ?? BY_ID.get(readStored(V50_STORAGE_KEY)) ?? null;
}

/** v55 account menu. Same screens as v50, stored on this cut. */
export function writeV55DashScreen(id: string) {
  try {
    window.sessionStorage.setItem(V55_STORAGE_KEY, id);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(V48_DASH_EVENT));
}

export function v55DashFrom(state: unknown): V48DashScreen | null {
  return BY_ID.get(dashIdFrom(state)) ?? BY_ID.get(readStored(V55_STORAGE_KEY)) ?? null;
}
