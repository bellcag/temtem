import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, LogOut, Menu, Settings, X } from "lucide-react";
import { ActionButtonIcon, IconSemiMonoButton } from "@/components/dls/ActionButton";
import menuHamburgerIcon from "@/assets/figma/menu-hamburger.svg";
import { useApp, type Role } from "@/lib/app-state";
import { V48_DASH_EVENT, V48_DASH_SCREENS, v48DashFrom, v50DashFrom, v55DashFrom, writeV48DashScreen, writeV50DashScreen, writeV55DashScreen } from "@/lib/dashboard-v48-screens";
import { V47_DASH_EMPTY, V47_DASH_EVENT, readV47DashEmpty, writeV47DashEmpty, type V47DashEmpty } from "@/lib/dashboard-v47-preview";
import { jobById, readSavedJobId } from "@/lib/process-job-context";
import { V48_HOME_HREF, V50_HOME_HREF, V52_HOME_HREF, V53_HOME_HREF, V54_HOME_HREF, V55_HOME_HREF, cutHomeHref } from "@/lib/process-v31-preview";
import { applyV31WorksStory, readV31WorksStory, V31_WORKS_STORY_CHANGED, V37_WORKS_STORIES, type V31WorksStory } from "@/lib/process-v31-seed";
import { DEMO_EMAILS } from "@/lib/auth-accounts";
import { V37_CHANGED, v37SignedInLabel } from "@/lib/process-v37";
import { clearV41OfficerUnit } from "@/lib/v41-officer-units";
import { resetAskLanding, seedAskAnswer, seedAskClarify, seedAskConflict, seedAskConflicts, seedAskDlsStates, seedAskList, seedAskMonths, seedAskNotFound, seedAskOffTopic, seedAskSources } from "@/pages/ChatV42";
import { CONTRACTOR, OFFICER, TENANT } from "@/lib/tenancy-data";
import { cn } from "@/lib/utils";
import logo from "@/assets/figma-setup/logo.svg";
import caretDown from "@/assets/figma/caret-down.svg";
import caretUp from "@/assets/figma/caret-up.svg";
import homeIcon from "@/assets/figma-setup/home.svg";
import processIcon from "@/assets/figma-setup/process.svg";
import documentsIcon from "@/assets/figma-setup/documents.svg";
import projectsIcon from "@/assets/figma-setup/projects.svg";
import usefulLinksIcon from "@/assets/figma-setup/useful-links.svg";
import contactsIcon from "@/assets/figma-setup/contacts.svg";
import messageChatIcon from "@/assets/figma-setup/message-chat.svg";
import settingsIcon from "@/assets/figma-setup/settings.svg";
import logoutIcon from "@/assets/figma-setup/logout.svg";

type NavItem = {
  to: string;
  label: string;
  icon: string;
  children?: { to: string; label: string }[];
};

const ICONS: Record<string, string> = {
  home: homeIcon,
  process: processIcon,
  documents: documentsIcon,
  projects: projectsIcon,
  "useful-links": usefulLinksIcon,
  contacts: contactsIcon,
  "message-chat": messageChatIcon,
  settings: settingsIcon,
  logout: logoutIcon,
};

const ICON_LEAF: Record<string, { w: number; h: number }> = {
  home: { w: 15.19, h: 16.67 },
  process: { w: 16.67, h: 16.67 },
  documents: { w: 15, h: 16.67 },
  projects: { w: 14, h: 16.67 },
  "useful-links": { w: 16.67, h: 16.67 },
  contacts: { w: 18.33, h: 13.33 },
  "message-chat": { w: 16.67, h: 16.67 },
  settings: { w: 15.8, h: 16.67 },
  logout: { w: 13.76, h: 16.32 },
};

function navFor(prefix: "v44" | "v47" | "v48" | "v49" | "v50" | "v52" | "v53" | "v54" | "v55"): NavItem[] {
  const ask: NavItem = { to: `/chat-${prefix}`, label: "Ask TeMPo AI", icon: "message-chat" };
  const items: NavItem[] = [
    {
      to: `/process-${prefix}`,
      label: "Tenancy Journey",
      icon: "process",
      children: [
        { to: `/process-${prefix}`, label: "Journey guide" },
        { to: `/works-${prefix}`, label: "Projects" },
      ],
    },
    { to: "/documents", label: "Documents", icon: "documents" },
    { to: "/apps", label: "Useful Links", icon: "useful-links" },
    { to: "/contacts", label: "Contacts", icon: "contacts" },
  ];
  if (prefix === "v44") items.unshift({ to: `/home-${prefix}`, label: "Home", icon: "home" });
  if (prefix === "v47" || prefix === "v50" || prefix === "v52" || prefix === "v53" || prefix === "v54" || prefix === "v55") return [...items, ask];
  items.splice(prefix === "v44" ? 3 : 2, 0, ask);
  return items;
}

function Glyph({ src, leaf }: { src: string; leaf: { w: number; h: number } }) {
  return (
    <span className="relative size-5 shrink-0">
      <img
        src={src}
        alt=""
        className="absolute block max-w-none"
        style={{ width: leaf.w, height: leaf.h, left: (20 - leaf.w) / 2, top: (20 - leaf.h) / 2 }}
      />
    </span>
  );
}

const PROJECT_STORIES: { id: V31WorksStory; label: string }[] = V37_WORKS_STORIES.flatMap((story) => {
  const row = story.id === "exit" ? { ...story, label: "Outgoing handover" } : story;
  return story.id === "busy" ? [row, { id: "past" as const, label: "Past projects" }] : [row];
});

const SCREEN_GROUPS = [
  { id: "projects", label: "Projects" },
  { id: "dashboard", label: "Dashboard" },
  { id: "chats", label: "Chats" },
] as const;

/** v50 chat module. Flows first, then the answer screens those flows open. */
const CHAT_SCREENS: { id: string; label: string }[] = [
  { id: "open", label: "Open Ask TeMPo AI" },
  { id: "ask", label: "Ask a question" },
  { id: "answer", label: "Get an answer" },
  { id: "list", label: "Manage chats" },
  { id: "accuracy", label: "Search accuracy" },
  { id: "panel", label: "Show or hide the panel" },
  { id: "clarify", label: "Clarification" },
  { id: "off-topic", label: "Off-topic" },
  { id: "not-found", label: "Not in the library" },
  { id: "sources", label: "Multiple sources" },
  { id: "conflict", label: "Conflicting sources" },
  { id: "conflicts", label: "Several conflicts" },
  { id: "months", label: "Across months" },
  { id: "states", label: "Message states" },
];

type ScreenGroupId = (typeof SCREEN_GROUPS)[number]["id"];

function dashMenuLabel(label: string) {
  return label.replace(/^Dashboard · /, "");
}

/** v50 account menu. Projects, Dashboard, and Chats each open their key screens. */
function ScreenGroups({
  open,
  projectStory,
  dashId,
  chatId,
  onToggle,
  onStory,
  onDash,
  onChat,
  list,
}: {
  open: Record<ScreenGroupId, boolean>;
  projectStory: V31WorksStory | null;
  dashId: string | null;
  chatId: string | null;
  onToggle: (id: ScreenGroupId) => void;
  onStory: (story: V31WorksStory) => void;
  onDash: (id: string) => void;
  onChat: (id: string) => void;
  list?: boolean;
}) {
  return (
    <>
      {SCREEN_GROUPS.map((group) => {
        const expanded = open[group.id];
        const parent = (
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => onToggle(group.id)}
            className="flex min-h-9 w-full items-center justify-between gap-2 px-3 py-1.5 text-left text-sm leading-[18px] font-bold text-grey-900 hover:bg-grey-50"
          >
            {group.label}
            <Glyph src={expanded ? caretUp : caretDown} leaf={expanded ? { w: 12, h: 7 } : { w: 10, h: 6 }} />
          </button>
        );
        const stories =
          group.id === "projects" && expanded
            ? PROJECT_STORIES.map((story) => (
                <button
                  key={story.id}
                  type="button"
                  role={list ? "option" : "menuitem"}
                  aria-current={list ? undefined : projectStory === story.id ? "true" : undefined}
                  aria-selected={list ? projectStory === story.id : undefined}
                  onClick={() => onStory(story.id)}
                  className={cn(
                    "flex min-h-9 w-full items-center px-6 py-1.5 text-left text-sm leading-[18px]",
                    projectStory === story.id ? "bg-purple-100 font-bold text-purple-700" : "text-grey-900 hover:bg-grey-50",
                  )}
                >
                  {story.label}
                </button>
              ))
            : group.id === "dashboard" && expanded
              ? V48_DASH_SCREENS.map((screen) => (
                  <button
                    key={screen.id}
                    type="button"
                    role={list ? "option" : "menuitem"}
                    aria-current={list ? undefined : dashId === screen.id ? "true" : undefined}
                    aria-selected={list ? dashId === screen.id : undefined}
                    onClick={() => onDash(screen.id)}
                    className={cn(
                      "flex min-h-9 w-full items-center px-6 py-1.5 text-left text-sm leading-[18px]",
                      dashId === screen.id ? "bg-purple-100 font-bold text-purple-700" : "text-grey-900 hover:bg-grey-50",
                    )}
                  >
                    {dashMenuLabel(screen.label)}
                  </button>
                ))
              : group.id === "chats" && expanded
                ? CHAT_SCREENS.map((screen) => (
                    <button
                      key={screen.id}
                      type="button"
                      role={list ? "option" : "menuitem"}
                      aria-current={list ? undefined : chatId === screen.id ? "true" : undefined}
                      aria-selected={list ? chatId === screen.id : undefined}
                      onClick={() => onChat(screen.id)}
                      className={cn(
                        "flex min-h-9 w-full items-center px-6 py-1.5 text-left text-sm leading-[18px]",
                        chatId === screen.id ? "bg-purple-100 font-bold text-purple-700" : "text-grey-900 hover:bg-grey-50",
                      )}
                    >
                      {screen.label}
                    </button>
                  ))
              : null;
        return list ? (
          <li key={group.id}>
            {parent}
            {stories}
          </li>
        ) : (
          <div key={group.id}>
            {parent}
            {stories}
          </div>
        );
      })}
    </>
  );
}

const ROLES: { id: Role; label: string }[] = [
  { id: "tenant", label: "Tenant" },
  { id: "contractor", label: "Contractor" },
  { id: "officer", label: "Project Officer" },
];

const PROFILE: Record<Role, { initials: string; email: string }> = {
  tenant: { initials: "ST", email: DEMO_EMAILS.tenant },
  contractor: { initials: "RK", email: DEMO_EMAILS.contractor },
  officer: { initials: "DW", email: DEMO_EMAILS.officer },
};

/** One line, the full width of the menu. A name that does not fit ends in an ellipsis, and hover shows the rest. */
function MenuLine({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [cut, setCut] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setCut(el.scrollWidth > el.clientWidth + 1);
  }, [text]);
  return (
    <span ref={ref} title={cut ? text : undefined} className={cn("block w-full truncate", className)}>
      {text}
    </span>
  );
}

function activeItem(pathname: string, to: string) {
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function TopNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { role, setRole, signIn, signOut, unit, effectiveUnit } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [journeyOpen, setJourneyOpen] = useState(false);
  const [journeyExpanded, setJourneyExpanded] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);
  const [projectStory, setProjectStory] = useState<V31WorksStory | null>(() => readV31WorksStory());
  const [screenGroups, setScreenGroups] = useState<Record<ScreenGroupId, boolean>>({
    projects: true,
    dashboard: false,
    chats: false,
  });
  const [chatScreen, setChatScreen] = useState<string | null>(null);
  const [dashTick, setDashTick] = useState(0);
  useEffect(() => {
    const sync = () => setProjectStory(readV31WorksStory());
    window.addEventListener(V31_WORKS_STORY_CHANGED, sync);
    return () => window.removeEventListener(V31_WORKS_STORY_CHANGED, sync);
  }, []);
  useEffect(() => {
    const refresh = () => setDashTick((n) => n + 1);
    window.addEventListener(V48_DASH_EVENT, refresh);
    window.addEventListener(V47_DASH_EVENT, refresh);
    return () => {
      window.removeEventListener(V48_DASH_EVENT, refresh);
      window.removeEventListener(V47_DASH_EVENT, refresh);
    };
  }, []);
  const prefix: "v44" | "v47" | "v48" | "v49" | "v50" | "v52" | "v53" | "v54" | "v55" = location.pathname.includes("-v55") || cutHomeHref(location.pathname) === "/home-v55"
    ? "v55"
    : location.pathname.includes("-v54") || cutHomeHref(location.pathname) === "/home-v54"
    ? "v54"
    : location.pathname.includes("-v53") || cutHomeHref(location.pathname) === "/home-v53"
    ? "v53"
    : location.pathname.includes("-v52") || cutHomeHref(location.pathname) === "/home-v52"
    ? "v52"
    : location.pathname.includes("-v50") || cutHomeHref(location.pathname) === "/home-v50"
    ? "v50"
    : location.pathname.includes("-v49") || cutHomeHref(location.pathname) === "/home-v49"
    ? "v49"
    : location.pathname.includes("-v48") || cutHomeHref(location.pathname) === V48_HOME_HREF
    ? "v48"
    : location.pathname.includes("-v47")
      ? "v47"
      : "v44";
  const likeV50 = prefix === "v50" || prefix === "v52" || prefix === "v53" || prefix === "v54" || prefix === "v55";
  const homeHref = prefix === "v55" ? V55_HOME_HREF : prefix === "v54" ? V54_HOME_HREF : prefix === "v53" ? V53_HOME_HREF : prefix === "v52" ? V52_HOME_HREF : likeV50 ? V50_HOME_HREF : V48_HOME_HREF;
  const lib = prefix === "v47" || prefix === "v48" || prefix === "v49" || likeV50;
  const accountCard = prefix === "v49" || likeV50;
  const dashScreen = prefix === "v48" ? v48DashFrom(location.state) : prefix === "v55" ? v55DashFrom(location.state) : likeV50 ? v50DashFrom(location.state) : null;
  const mobileFrame = dashScreen?.frame === "mobile";
  const openDash = (id: string, nextRole: Role) => {
    if (prefix === "v55") writeV55DashScreen(id);
    else if (likeV50) writeV50DashScreen(id);
    else writeV48DashScreen(id);
    signIn(nextRole);
    setAccountOpen(false);
    setRoleOpen(false);
    setMenuOpen(false);
    navigate(homeHref, { state: { dash: id } });
  };
  const openDashById = (id: string) => {
    const screen = V48_DASH_SCREENS.find((row) => row.id === id);
    if (screen) openDash(screen.id, screen.role);
  };
  const openV47Dash = (id: V47DashEmpty) => {
    writeV47DashEmpty(id);
    setAccountOpen(false);
    setRoleOpen(false);
    setMenuOpen(false);
    if (!location.pathname.includes("home-v47")) navigate("/home-v47");
  };
  const v47Dash = prefix === "v47" ? readV47DashEmpty() : null;
  const openProjectStory = (story: V31WorksStory) => {
    const home = role === "officer" ? (effectiveUnit ?? unit) : role === "contractor" ? jobById(readSavedJobId()).unit : unit;
    applyV31WorksStory(home, role, story);
    setAccountOpen(false);
    setRoleOpen(false);
    setMenuOpen(false);
    const list = story === "archive" ? "?list=archived" : story === "past" ? "?list=past" : "";
    navigate(`/works-${prefix}${list}`);
    queueMicrotask(() => window.dispatchEvent(new CustomEvent(V37_CHANGED)));
  };
  const openChatScreen = (id: string) => {
    setChatScreen(id);
    setAccountOpen(false);
    setRoleOpen(false);
    setMenuOpen(false);
    const go = (state?: object) => navigate(`/chat-${prefix}`, { state });
    if (id === "open") {
      resetAskLanding(prefix);
      go({ empty: true });
      return;
    }
    if (id === "ask") {
      go({ question: "What must a Letter of Indemnity say about the work location?" });
      return;
    }
    if (id === "list") {
      seedAskList(prefix);
      go({ open: "ask-list-loi" });
      return;
    }
    if (id === "accuracy") {
      setRole("officer");
      seedAskAnswer(prefix);
      go({ open: "ask-answer", panel: "sources" });
      return;
    }
    if (id === "answer") {
      seedAskAnswer(prefix);
      go({ open: "ask-answer" });
      return;
    }
    if (id === "panel") {
      seedAskAnswer(prefix);
      go({ open: "ask-answer", panel: "sources" });
      return;
    }
    if (id === "clarify") {
      seedAskClarify(prefix);
      go({ open: "ask-clarify" });
      return;
    }
    if (id === "off-topic") {
      seedAskOffTopic(prefix);
      go({ open: "ask-off-topic" });
      return;
    }
    if (id === "not-found") {
      seedAskNotFound(prefix);
      go({ open: "ask-not-found" });
      return;
    }
    if (id === "sources") {
      seedAskSources(prefix);
      go({ open: "ask-sources" });
      return;
    }
    if (id === "conflict") {
      seedAskConflict(prefix);
      go({ open: "ask-conflict" });
      return;
    }
    if (id === "conflicts") {
      seedAskConflicts(prefix);
      go({ open: "ask-conflicts" });
      return;
    }
    if (id === "months") {
      seedAskMonths(prefix);
      go({ open: "ask-across-months" });
      return;
    }
    seedAskDlsStates(prefix);
    go({ open: "ask-dls-states" });
  };
  void dashTick;
  const items = navFor(prefix);
  const profile = PROFILE[role];
  const userLabel = v37SignedInLabel(role) ?? (role === "officer" ? OFFICER.fullName : role === "contractor" ? CONTRACTOR.fullName : TENANT.fullName);

  useEffect(() => {
    setMenuOpen(false);
    setAccountOpen(false);
    setJourneyOpen(false);
    setRoleOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (prefix !== "v48" && !likeV50) return;
    const open = prefix === "v55" ? v55DashFrom(location.state)?.open : likeV50 ? v50DashFrom(location.state)?.open : v48DashFrom(location.state).open;
    if (!open) return;
    setMenuOpen(open === "menu");
    setAccountOpen(false);
    setJourneyOpen(open === "journey");
    setRoleOpen(false);
  }, [location.pathname, location.state, prefix, dashTick]);

  useEffect(() => {
    const onJourney = items.some((item) => item.children?.some((child) => activeItem(location.pathname, child.to)));
    if (onJourney) setJourneyExpanded(true);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [menuOpen]);

  const logOut = () => {
    signOut();
    clearV41OfficerUnit();
    navigate("/login");
  };

  return (
    <>
      <header
        className={cn(
          "flex shrink-0 items-center gap-4 border-b bg-white desktop:h-[76px] desktop:px-10",
          lib ? "h-[68px] border-grey-100 px-5 desktop:border-grey-200" : "h-14 border-grey-100 px-4",
        )}
      >
        <Link to={`/home-${prefix}`} aria-label="Home" className="shrink-0">
          <img
            src={logo}
            alt="CHANGI airport group"
            className={cn("block object-contain desktop:h-[35px] desktop:w-[130px]", lib ? "h-7 w-[104px]" : "h-7 w-auto")}
          />
        </Link>
        <nav aria-label="Primary" className={cn("hidden min-w-0 flex-1 items-center gap-1", !mobileFrame && "desktop:flex", lib ? "ml-8" : "ml-4")}>
          {items.map((item) => {
            const active = item.children
              ? item.children.some((child) => activeItem(location.pathname, child.to))
              : activeItem(location.pathname, item.to);
            if (item.children) {
              return (
                <div key={item.label} className="relative">
                  <button
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={journeyOpen}
                    onClick={() => setJourneyOpen((open) => !open)}
                    className={cn(
                      lib
                        ? "inline-flex h-9 shrink-0 items-center gap-2 rounded-[6px] px-3 text-base leading-5 font-bold text-grey-700"
                        : "inline-flex h-9 shrink-0 items-center gap-1 rounded-[8px] px-3 text-sm leading-[18px] text-grey-900",
                      active || journeyOpen ? "bg-grey-50 font-bold" : lib ? "hover:bg-grey-25" : "hover:bg-grey-50",
                    )}
                  >
                    {item.label}
                    {lib ? (
                      <Glyph src={journeyOpen ? caretUp : caretDown} leaf={journeyOpen ? { w: 12, h: 7 } : { w: 10, h: 6 }} />
                    ) : (
                      <ChevronDown className="size-4" aria-hidden />
                    )}
                  </button>
                  {journeyOpen ? (
                    <div
                      className={cn(
                        "absolute top-full left-0 z-50 min-w-[180px] overflow-hidden border border-grey-200 bg-white shadow-[var(--shadow-light-bg)]",
                        lib ? "mt-1.5 flex flex-col gap-1.5 rounded-[6px] p-1" : "mt-2 rounded-[8px] py-1",
                      )}
                      role="menu"
                    >
                      {item.children.map((child) => {
                        const childActive = activeItem(location.pathname, child.to);
                        return (
                          <Link
                            key={child.to}
                            to={child.to}
                            role="menuitem"
                            aria-current={childActive ? "page" : undefined}
                            className={cn(
                              lib
                                ? "flex h-[34px] items-center rounded-[4px] px-2 text-sm leading-[18px] text-grey-700 hover:bg-grey-25"
                                : "flex h-9 items-center px-3 text-sm leading-[18px] text-grey-900 hover:bg-grey-50",
                              childActive && "bg-grey-50 font-bold",
                            )}
                          >
                            {child.label}
                          </Link>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              );
            }
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  lib
                    ? "inline-flex h-9 shrink-0 items-center rounded-[6px] px-3 text-base leading-5 font-bold text-grey-700"
                    : "inline-flex h-9 shrink-0 items-center rounded-[8px] px-3 text-sm leading-[18px] text-grey-900",
                  active ? "bg-grey-50 font-bold" : lib ? "hover:bg-grey-25" : "hover:bg-grey-50",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className={cn("relative ml-auto", mobileFrame ? "hidden" : "hidden desktop:block")}>
          {lib ? (
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={accountOpen}
              onClick={() => setAccountOpen((open) => !open)}
              className="inline-flex h-9 items-center rounded-[8px] border border-grey-300 px-3 text-sm leading-[18px] font-bold text-grey-700 hover:bg-grey-25"
            >
              <span className="px-1">{userLabel}</span>
              <Glyph src={accountOpen ? caretUp : caretDown} leaf={accountOpen ? { w: 12, h: 7 } : { w: 10, h: 6 }} />
            </button>
          ) : (
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={accountOpen}
              onClick={() => setAccountOpen((open) => !open)}
              className="inline-flex h-10 items-center gap-2 rounded-[8px] border border-grey-200 px-3 text-sm leading-[18px] font-bold text-grey-900 hover:bg-grey-50"
            >
              {userLabel}
              <ChevronDown className="size-4" aria-hidden />
            </button>
          )}
          {accountOpen ? (
            <div
              role="menu"
              aria-label="Account"
              className={cn(
                "absolute top-full right-0 z-50 rounded-[8px] border border-grey-200 bg-white shadow-[var(--shadow-lg)]",
                accountCard
                  ? likeV50
                    ? "mt-2.5 max-h-[70vh] w-[243px] overflow-y-auto"
                    : "mt-2.5 w-[362px] overflow-hidden"
                  : cn("w-64 overflow-hidden py-1 shadow-[var(--shadow-light-bg)]", lib ? "mt-2.5" : "mt-2", (prefix === "v48" || prefix === "v47") && "max-h-[70vh] w-[22rem] overflow-y-auto"),
              )}
            >
              {accountCard ? (
                <>
                  <Link to={`/settings-${prefix}`} role="menuitem" className={cn("flex w-full items-center gap-3 px-3 text-base leading-5 text-grey-700 hover:bg-grey-25", likeV50 ? "h-[52px]" : "py-1.5")}>
                    <Glyph src={settingsIcon} leaf={ICON_LEAF.settings} />
                    Settings
                  </Link>
                  <button type="button" onClick={logOut} role="menuitem" className={cn("flex w-full items-center gap-3 px-3 text-left text-base leading-5 text-grey-700 hover:bg-grey-25", likeV50 ? "h-[52px]" : "py-1.5")}>
                    <Glyph src={logoutIcon} leaf={ICON_LEAF.logout} />
                    Log Out
                  </button>
                  <div className={cn("flex w-full flex-col px-3", likeV50 ? "h-[74px] justify-center gap-2 border-t border-grey-200" : "gap-3 pb-3")}>
                    {likeV50 ? null : <div className="h-px w-full bg-grey-200" />}
                    <div className="flex w-full min-w-0 items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-grey-100 text-sm leading-5 font-bold text-grey-700">
                        {profile.initials}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <MenuLine text={userLabel} className="text-sm leading-5 font-bold text-grey-700" />
                        <MenuLine text={profile.email} className="text-sm leading-[18px] text-grey-700" />
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <>
              <p className="px-3 py-2 text-xs leading-4 text-grey-500">{profile.email}</p>
              <Link to={`/settings-${prefix}`} className="flex h-9 items-center gap-2 px-3 text-sm text-grey-900 hover:bg-grey-50" role="menuitem">
                <Settings className="size-4" aria-hidden />
                Settings
              </Link>
              <button type="button" onClick={logOut} className="flex h-9 w-full items-center gap-2 px-3 text-left text-sm text-grey-900 hover:bg-grey-50" role="menuitem">
                <LogOut className="size-4" aria-hidden />
                Log out
              </button>
                </>
              )}
              {likeV50 ? (
                <div className="border-t border-grey-200 py-1">
                  <ScreenGroups
                    open={screenGroups}
                    projectStory={projectStory}
                    dashId={dashScreen?.id ?? null}
                    chatId={chatScreen}
                    onToggle={(id) => setScreenGroups((current) => ({ ...current, [id]: !current[id] }))}
                    onStory={openProjectStory}
                    onDash={openDashById}
                    onChat={openChatScreen}
                  />
                </div>
              ) : <>
              <p className="px-3 pt-2 pb-1 text-xs leading-4 font-bold tracking-[0.08em] text-grey-400 uppercase">Key screens</p>
              {prefix === "v48" ? V48_DASH_SCREENS.map((screen) => (
                <button key={screen.id} type="button" role="menuitem" onClick={() => openDash(screen.id, screen.role)} className="flex min-h-9 w-full items-center px-3 py-1.5 text-left text-sm text-grey-900 hover:bg-grey-50">
                  {screen.label}
                </button>
              )) : null}
              {prefix === "v48" ? null : <>
              {prefix === "v47" ? V47_DASH_EMPTY.map((screen) => (
                <button
                  key={screen.id}
                  type="button"
                  role="menuitem"
                  aria-checked={v47Dash === screen.id}
                  onClick={() => openV47Dash(screen.id)}
                  className={cn(
                    "flex min-h-9 w-full items-center px-3 py-1.5 text-left text-sm",
                    v47Dash === screen.id ? "bg-grey-50 font-bold text-grey-900" : "text-grey-900 hover:bg-grey-50",
                  )}
                >
                  {screen.label}
                </button>
              )) : null}
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  resetAskLanding(prefix);
                  setAccountOpen(false);
                  navigate(`/chat-${prefix}`, { state: { empty: true } });
                }}
                className="flex h-9 w-full items-center px-3 text-left text-sm text-grey-900 hover:bg-grey-50"
              >
                Ask TeMPo AI · first visit
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  seedAskMonths(prefix);
                  setAccountOpen(false);
                  navigate(`/chat-${prefix}`, { state: { open: "ask-across-months" } });
                }}
                className="flex h-9 w-full items-center px-3 text-left text-sm text-grey-900 hover:bg-grey-50"
              >
                Ask TeMPo AI · across months
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  seedAskOffTopic(prefix);
                  setAccountOpen(false);
                  navigate(`/chat-${prefix}`, { state: { open: "ask-off-topic" } });
                }}
                className="flex h-9 w-full items-center px-3 text-left text-sm text-grey-900 hover:bg-grey-50"
              >
                Ask TeMPo AI · off-topic
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  seedAskNotFound(prefix);
                  setAccountOpen(false);
                  navigate(`/chat-${prefix}`, { state: { open: "ask-not-found" } });
                }}
                className="flex h-9 w-full items-center px-3 text-left text-sm text-grey-900 hover:bg-grey-50"
              >
                Ask TeMPo AI · not in the library
              </button>
              {prefix === "v47" ? (
                <>
                  <button type="button" role="menuitem" onClick={() => { seedAskSources(prefix); setAccountOpen(false); navigate(`/chat-${prefix}`, { state: { open: "ask-sources" } }); }} className="flex h-9 w-full items-center px-3 text-left text-sm text-grey-900 hover:bg-grey-50">Ask TeMPo AI · multiple sources</button>
                  <button type="button" role="menuitem" onClick={() => { seedAskClarify(prefix); setAccountOpen(false); navigate(`/chat-${prefix}`, { state: { open: "ask-clarify" } }); }} className="flex h-9 w-full items-center px-3 text-left text-sm text-grey-900 hover:bg-grey-50">Ask TeMPo AI · clarification</button>
                  <button type="button" role="menuitem" onClick={() => { seedAskConflict(prefix); setAccountOpen(false); navigate(`/chat-${prefix}`, { state: { open: "ask-conflict" } }); }} className="flex h-9 w-full items-center px-3 text-left text-sm text-grey-900 hover:bg-grey-50">Ask TeMPo AI · conflicting sources</button>
                  <button type="button" role="menuitem" onClick={() => { seedAskConflicts(prefix); setAccountOpen(false); navigate(`/chat-${prefix}`, { state: { open: "ask-conflicts" } }); }} className="flex h-9 w-full items-center px-3 text-left text-sm text-grey-900 hover:bg-grey-50">Ask TeMPo AI · several conflicts</button>
                  <button type="button" role="menuitem" onClick={() => { seedAskDlsStates(prefix); setAccountOpen(false); navigate(`/chat-${prefix}`, { state: { open: "ask-dls-states" } }); }} className="flex h-9 w-full items-center px-3 text-left text-sm text-grey-900 hover:bg-grey-50">Ask TeMPo AI · DLS message states</button>
                </>
              ) : null}
              </>}
              <p className="px-3 pt-2 pb-1 text-xs leading-4 font-bold tracking-[0.08em] text-grey-400 uppercase">Sign in as</p>
              {ROLES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={role === item.id}
                  onClick={() => {
                    setAccountOpen(false);
                    if (prefix === "v48") {
                      openDash(item.id, item.id);
                      return;
                    }
                    if (item.id !== role) setRole(item.id);
                  }}
                  className={cn(
                    "flex h-9 w-full items-center px-3 text-left text-sm",
                    role === item.id ? "bg-grey-50 font-bold text-grey-900" : "text-grey-900 hover:bg-grey-50",
                  )}
                >
                  {item.label}
                </button>
              ))}
              </>}
            </div>
          ) : null}
        </div>
        {likeV50 ? (
          <IconSemiMonoButton
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="tempo-top-menu"
            onClick={() => setMenuOpen(true)}
            className={cn("ml-auto", !mobileFrame && "desktop:hidden")}
          >
            <ActionButtonIcon src={menuHamburgerIcon} />
          </IconSemiMonoButton>
        ) : (
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="tempo-top-menu"
          onClick={() => setMenuOpen(true)}
          className={cn(
            "ml-auto grid place-items-center rounded-[8px] hover:bg-grey-50",
            !mobileFrame && "desktop:hidden",
            lib ? "size-9 text-grey-700" : "size-10 text-grey-900",
          )}
        >
          <Menu className="size-5" aria-hidden />
          <span className="sr-only">Open menu</span>
        </button>
        )}
      </header>
      {menuOpen ? (
        <div
          id="tempo-top-menu"
          className={cn(
            "fixed inset-0 z-50 flex flex-col justify-between bg-white desktop:hidden",
            !lib && "py-5 pl-3 pr-[13px]",
          )}
        >
          <div className={cn("flex min-h-0 flex-1 flex-col", !lib && "gap-8")}>
          {lib ? (
            <div className="flex h-[60px] shrink-0 items-center justify-between border-b border-grey-100 px-5">
              <Link to={`/home-${prefix}`} aria-label="Home" onClick={() => setMenuOpen(false)} className="shrink-0">
                <img src={logo} alt="CHANGI airport group" className="block h-7 w-[104px] object-contain" />
              </Link>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMenuOpen(false)}
                className="grid size-6 shrink-0 place-items-center rounded-[8px] text-grey-700 hover:bg-grey-50"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>
          ) : (
            <div className="flex shrink-0 items-center justify-between px-3">
              <img src={logo} alt="CHANGI airport group" className="block h-[35px] w-[130px] object-contain" />
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMenuOpen(false)}
                className="grid size-10 shrink-0 place-items-center rounded-[var(--radius-sm)] text-black hover:bg-grey-50"
              >
                <X className="size-6" aria-hidden />
              </button>
            </div>
          )}
          <nav aria-label="Primary" className={cn("flex min-h-0 flex-col overflow-y-auto", lib ? "gap-2 px-5 pt-4 pb-10" : "gap-1")}>
            {items.map((item) => {
              if (item.children) {
                const active = item.children.some((child) => activeItem(location.pathname, child.to));
                return (
                  <div key={item.label} className="flex flex-col">
                    <button
                      type="button"
                      aria-expanded={journeyExpanded}
                      onClick={() => setJourneyExpanded((open) => !open)}
                      className={cn(
                        "flex h-11 w-full items-center px-3 text-left",
                        lib ? "rounded-[4px]" : "rounded-[var(--radius-sm)]",
                        journeyExpanded || active ? "bg-grey-50" : "hover:bg-grey-25",
                      )}
                    >
                      <span className="flex h-9 min-w-0 flex-1 items-center gap-3">
                        <Glyph src={ICONS[item.icon]} leaf={ICON_LEAF[item.icon]} />
                        <span className={cn("min-w-0 flex-1 text-base leading-5", lib ? "text-grey-700" : "text-grey-900", (journeyExpanded || active) && "font-bold")}>
                          {item.label}
                        </span>
                      </span>
                      <Glyph src={journeyExpanded ? caretUp : caretDown} leaf={journeyExpanded ? { w: 12, h: 7 } : { w: 10, h: 6 }} />
                    </button>
                    {journeyExpanded ? (
                      <div className="mt-3 flex items-stretch gap-3 pl-[18px]">
                        <span className="w-0.5 shrink-0 self-stretch bg-grey-200" aria-hidden />
                        <div className="flex min-w-0 flex-1 flex-col gap-1 pl-1.5">
                          {item.children.map((child) => {
                            const childActive = activeItem(location.pathname, child.to);
                            return (
                              <Link
                                key={child.to}
                                to={child.to}
                                aria-current={childActive ? "page" : undefined}
                                className={cn(
                                  "rounded-[var(--radius-sm)] px-2 py-2 text-sm leading-[18px] text-grey-700",
                                  childActive ? "bg-grey-50 font-bold" : "hover:bg-grey-25",
                                )}
                              >
                                {child.label}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    ) : null}
                  </div>
                );
              }
              const active = activeItem(location.pathname, item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex w-full items-center px-3 py-1",
                    lib ? "rounded-[4px] hover:bg-grey-25" : "rounded-[var(--radius-sm)]",
                    active && "bg-grey-50",
                  )}
                >
                  <span className="flex h-9 flex-1 items-center gap-3">
                    <Glyph src={ICONS[item.icon]} leaf={ICON_LEAF[item.icon]} />
                    <span className={cn("text-base leading-5", lib ? "text-grey-700" : "text-grey-900", active && "font-bold")}>{item.label}</span>
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>
        <div className={cn("flex flex-col gap-2", lib && "px-5 py-6")}>
          {lib ? <div className="h-px w-full bg-black/10" /> : null}
          <div className={cn(lib && "flex items-center gap-3")}>
          <div className={cn("flex flex-col gap-1", lib && "hidden")}>
            <Link
              to={`/settings-${prefix}`}
              className={cn(
                "flex w-full items-center rounded-[var(--radius-sm)] px-3 py-1",
                activeItem(location.pathname, `/settings-${prefix}`) && "bg-grey-50",
              )}
            >
              <span className="flex h-9 flex-1 items-center gap-3">
                <Glyph src={settingsIcon} leaf={ICON_LEAF.settings} />
                <span className={cn("text-base leading-5 text-grey-900", activeItem(location.pathname, `/settings-${prefix}`) && "font-bold")}>Settings</span>
              </span>
            </Link>
            <button type="button" onClick={logOut} className="flex w-full items-center rounded-[var(--radius-sm)] px-3 py-1 text-left hover:bg-grey-25">
              <span className="flex h-9 flex-1 items-center gap-3">
                <Glyph src={logoutIcon} leaf={ICON_LEAF.logout} />
                <span className="text-base leading-5 text-grey-900">Log Out</span>
              </span>
            </button>
          </div>
          {lib ? null : <div className="h-px w-full bg-grey-100" />}
          <div className={cn("relative", lib && "min-w-0 flex-1")}>
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={roleOpen}
              aria-label="Demo: sign in as"
              onClick={() => setRoleOpen((open) => !open)}
              className={cn("flex w-full items-center gap-4 px-1 py-2 text-left", lib ? "rounded-[8px]" : "rounded-[var(--radius-md)]")}
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-grey-100 text-base leading-6 font-bold text-grey-700">
                {profile.initials}
              </span>
              <span className="min-w-0">
                <span className="block text-sm leading-[18px] font-bold text-grey-700">{userLabel}</span>
                <span className="block text-xs leading-4 text-grey-700">{profile.email}</span>
              </span>
            </button>
            {roleOpen ? (
              <ul role="listbox" aria-label="Account" className={cn("absolute bottom-full left-0 z-40 mb-1 w-full overflow-hidden rounded-[var(--radius-sm)] border border-grey-200 bg-white py-1 shadow-[var(--shadow-light-bg)]", (prefix === "v48" || likeV50) && "max-h-[70vh] overflow-y-auto")}>
                {likeV50 ? (
                  <>
                    <ScreenGroups
                      list
                      open={screenGroups}
                      projectStory={projectStory}
                      dashId={dashScreen?.id ?? null}
                      chatId={chatScreen}
                      onToggle={(id) => setScreenGroups((current) => ({ ...current, [id]: !current[id] }))}
                      onStory={openProjectStory}
                      onDash={openDashById}
                      onChat={openChatScreen}
                    />
                    <li className="mx-3 my-1 h-px bg-grey-100" aria-hidden />
                  </>
                ) : <>
                <li className="px-3 pt-2 pb-1 text-xs leading-4 font-bold tracking-[0.08em] text-grey-400 uppercase">Key screens</li>
                {prefix === "v48" ? V48_DASH_SCREENS.map((screen) => (
                  <li key={screen.id}>
                    <button type="button" role="option" onClick={() => openDash(screen.id, screen.role)} className="flex min-h-9 w-full items-center px-3 py-1.5 text-left text-sm text-grey-900 hover:bg-grey-50">
                      {screen.label}
                    </button>
                  </li>
                )) : null}
                {prefix === "v48" ? null : <>
                {prefix === "v47" ? V47_DASH_EMPTY.map((screen) => (
                  <li key={screen.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={v47Dash === screen.id}
                      onClick={() => openV47Dash(screen.id)}
                      className={cn(
                        "flex min-h-9 w-full items-center px-3 py-1.5 text-left text-sm",
                        v47Dash === screen.id ? "bg-grey-50 font-bold text-grey-900" : "text-grey-900 hover:bg-grey-50",
                      )}
                    >
                      {screen.label}
                    </button>
                  </li>
                )) : null}
                <li>
                  <button
                    type="button"
                    role="option"
                    onClick={() => {
                      resetAskLanding(prefix);
                      setRoleOpen(false);
                      setMenuOpen(false);
                      navigate(`/chat-${prefix}`, { state: { empty: true } });
                    }}
                    className="flex h-9 w-full items-center px-3 text-left text-sm text-grey-900 hover:bg-grey-50"
                  >
                    Ask TeMPo AI · first visit
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    role="option"
                    onClick={() => {
                      seedAskMonths(prefix);
                      setRoleOpen(false);
                      setMenuOpen(false);
                      navigate(`/chat-${prefix}`, { state: { open: "ask-across-months" } });
                    }}
                    className="flex h-9 w-full items-center px-3 text-left text-sm text-grey-900 hover:bg-grey-50"
                  >
                    Ask TeMPo AI · across months
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    role="option"
                    onClick={() => {
                      seedAskOffTopic(prefix);
                      setRoleOpen(false);
                      setMenuOpen(false);
                      navigate(`/chat-${prefix}`, { state: { open: "ask-off-topic" } });
                    }}
                    className="flex h-9 w-full items-center px-3 text-left text-sm text-grey-900 hover:bg-grey-50"
                  >
                    Ask TeMPo AI · off-topic
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    role="option"
                    onClick={() => {
                      seedAskNotFound(prefix);
                      setRoleOpen(false);
                      setMenuOpen(false);
                      navigate(`/chat-${prefix}`, { state: { open: "ask-not-found" } });
                    }}
                    className="flex h-9 w-full items-center px-3 text-left text-sm text-grey-900 hover:bg-grey-50"
                  >
                    Ask TeMPo AI · not in the library
                  </button>
                </li>
                {prefix === "v48" ? null : prefix === "v47" ? (
                  <>
                    <li><button type="button" onClick={() => { seedAskSources(prefix); setRoleOpen(false); setMenuOpen(false); navigate(`/chat-${prefix}`, { state: { open: "ask-sources" } }); }} className="flex h-9 w-full items-center px-3 text-left text-sm text-grey-900 hover:bg-grey-50">Ask TeMPo AI · multiple sources</button></li>
                    <li><button type="button" onClick={() => { seedAskClarify(prefix); setRoleOpen(false); setMenuOpen(false); navigate(`/chat-${prefix}`, { state: { open: "ask-clarify" } }); }} className="flex h-9 w-full items-center px-3 text-left text-sm text-grey-900 hover:bg-grey-50">Ask TeMPo AI · clarification</button></li>
                    <li><button type="button" onClick={() => { seedAskConflict(prefix); setRoleOpen(false); setMenuOpen(false); navigate(`/chat-${prefix}`, { state: { open: "ask-conflict" } }); }} className="flex h-9 w-full items-center px-3 text-left text-sm text-grey-900 hover:bg-grey-50">Ask TeMPo AI · conflicting sources</button></li>
                    <li><button type="button" onClick={() => { seedAskConflicts(prefix); setRoleOpen(false); setMenuOpen(false); navigate(`/chat-${prefix}`, { state: { open: "ask-conflicts" } }); }} className="flex h-9 w-full items-center px-3 text-left text-sm text-grey-900 hover:bg-grey-50">Ask TeMPo AI · several conflicts</button></li>
                    <li><button type="button" onClick={() => { seedAskDlsStates(prefix); setRoleOpen(false); setMenuOpen(false); navigate(`/chat-${prefix}`, { state: { open: "ask-dls-states" } }); }} className="flex h-9 w-full items-center px-3 text-left text-sm text-grey-900 hover:bg-grey-50">Ask TeMPo AI · DLS message states</button></li>
                  </>
                ) : null}
                </>}
                </>}
                {likeV50 ? null : <li className="mx-3 my-1 h-px bg-grey-100" aria-hidden />}
                {ROLES.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={role === item.id}
                      onClick={() => {
                        setRoleOpen(false);
                        if (prefix === "v48") {
                          openDash(item.id, item.id);
                          return;
                        }
                        if (item.id !== role) setRole(item.id);
                      }}
                      className={cn(
                        "flex h-9 w-full items-center px-3 text-left text-sm",
                        role === item.id ? "bg-grey-50 font-bold text-grey-900" : "text-grey-900 hover:bg-grey-50",
                      )}
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          {lib ? (
            <>
              <Link
                to={`/settings-${prefix}`}
                aria-label="Settings"
                className={cn(
                  "grid h-14 w-9 shrink-0 place-items-center rounded-[4px] hover:bg-grey-25",
                  activeItem(location.pathname, `/settings-${prefix}`) && "bg-grey-50",
                )}
              >
                <Glyph src={settingsIcon} leaf={ICON_LEAF.settings} />
              </Link>
              <button
                type="button"
                aria-label="Log Out"
                onClick={logOut}
                className="grid h-14 w-9 shrink-0 place-items-center rounded-[4px] hover:bg-grey-25"
              >
                <Glyph src={logoutIcon} leaf={ICON_LEAF.logout} />
              </button>
            </>
          ) : null}
          </div>
        </div>
        </div>
      ) : null}
    </>
  );
}
