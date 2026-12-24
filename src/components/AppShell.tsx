import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { SideNav } from "@/components/SideNav";
import { AssistantPanel } from "@/components/AssistantPanel";
import { useFigmaFullCapture } from "@/lib/figma-capture";
import { TopNav } from "@/components/TopNav";
import { V41_HOME_HREF, V42_HOME_HREF, V43_HOME_HREF, V44_HOME_HREF, V45_HOME_HREF, V46_HOME_HREF, V47_HOME_HREF, V48_HOME_HREF, V49_HOME_HREF, V50_HOME_HREF, V55_HOME_HREF, cutHomeHref, isV41Path, isV42Path, isV43Path, isV44Path, isV45Path, isV46Path, isV47Path, isV48Path, isV49Path, usesV50Cut, usesV37Cut, rememberCutFromPath, usesV36Chrome } from "@/lib/process-v31-preview";
import { captureV37Actor } from "@/lib/process-v37";
import { cn } from "@/lib/utils";
import logoMobile from "@/assets/figma-setup/logo-mobile.svg";

export function AppShell() {
  const [navOpen, setNavOpen] = useState(false);
  const [navCollapsed, setNavCollapsed] = useState(false);
  const location = useLocation();
  if (usesV37Cut(location.pathname)) captureV37Actor(location.search);
  const figmaFull = useFigmaFullCapture();
  const onV41 = isV41Path(location.pathname) || cutHomeHref(location.pathname) === V41_HOME_HREF;
  const onV42 = isV42Path(location.pathname) || cutHomeHref(location.pathname) === V42_HOME_HREF;
  const onV43 = isV43Path(location.pathname) || cutHomeHref(location.pathname) === V43_HOME_HREF;
  const onV44 = isV44Path(location.pathname) || cutHomeHref(location.pathname) === V44_HOME_HREF;
  const onV45 = isV45Path(location.pathname) || cutHomeHref(location.pathname) === V45_HOME_HREF;
  const onV46 = isV46Path(location.pathname) || cutHomeHref(location.pathname) === V46_HOME_HREF;
  const onV47 = isV47Path(location.pathname) || cutHomeHref(location.pathname) === V47_HOME_HREF;
  const onV48 = isV48Path(location.pathname) || cutHomeHref(location.pathname) === V48_HOME_HREF;
  const onV49 = isV49Path(location.pathname) || cutHomeHref(location.pathname) === V49_HOME_HREF;
  const onV50 = usesV50Cut(location.pathname) || cutHomeHref(location.pathname) === V50_HOME_HREF || cutHomeHref(location.pathname) === V55_HOME_HREF;
  const onLatest = onV41 || onV42 || onV43 || onV45 || onV46;
  const chatFill =
    location.pathname === "/chat-v45" || location.pathname.startsWith("/chat-v45/") ||
    location.pathname === "/chat-v46" || location.pathname.startsWith("/chat-v46/");
  const chatWash =
    location.pathname === "/chat-v42" ||
    location.pathname.startsWith("/chat-v42/") ||
    location.pathname === "/chat-v43" ||
    location.pathname.startsWith("/chat-v43/") ||
    location.pathname === "/chat-v44" ||
    location.pathname.startsWith("/chat-v44/") ||
    location.pathname === "/chat-v47" ||
    location.pathname.startsWith("/chat-v47/") ||
    location.pathname === "/chat-v48" ||
    location.pathname.startsWith("/chat-v48/") ||
    location.pathname === "/chat-v49" ||
    location.pathname.startsWith("/chat-v49/") ||
    location.pathname === "/chat-v50" ||
    location.pathname.startsWith("/chat-v50/") ||
    location.pathname === "/chat-v52" ||
    location.pathname.startsWith("/chat-v52/") ||
    location.pathname === "/chat-v53" ||
    location.pathname.startsWith("/chat-v53/") ||
    location.pathname === "/chat-v54" ||
    location.pathname.startsWith("/chat-v54/") ||
    location.pathname === "/chat-v55" ||
    location.pathname.startsWith("/chat-v55/");

  useEffect(() => {
    rememberCutFromPath(location.pathname);
  }, [location.pathname]);

  // Close mobile drawer on route change
  useEffect(() => {
    setNavOpen(false);
  }, [location.pathname]);

  // Lock body scroll while drawer is open (iPhone)
  useEffect(() => {
    if (!navOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [navOpen]);

  if (onV44 || onV47 || onV48 || onV49 || onV50) {
    return (
      <div className={cn("flex flex-col bg-grey-25", figmaFull ? "min-h-full" : "h-full min-h-0")}>
        <TopNav />
        <main
          className={cn(
            "min-h-0 flex-1",
            chatWash
              ? "flex flex-col overflow-hidden bg-white p-0"
              : cn("px-4 tablet:px-8 desktop:px-8", figmaFull ? "overflow-visible" : "overflow-y-auto overflow-x-hidden"),
          )}
        >
          <div className={cn(chatWash && "flex min-h-0 flex-1 flex-col")}>
            <Outlet />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex",
        usesV36Chrome(location.pathname) ? "bg-grey-25" : "bg-grey-50",
        figmaFull ? "min-h-full" : "h-full min-h-0",
      )}
    >
      {/* Phone / side-preview chrome — persistent SideNav from 1280 */}
      <header className="app-mobile-bar fixed inset-x-0 top-0 z-40 flex h-14 items-center gap-3 border-b border-grey-100 bg-white px-4 print:hidden desktop:hidden">
        <button
          type="button"
          aria-expanded={navOpen}
          aria-controls="tempo-sidenav"
          onClick={() => setNavOpen((v) => !v)}
          className="grid h-10 w-10 place-items-center rounded-[var(--radius-sm)] text-black hover:bg-grey-50"
        >
          {navOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          <span className="sr-only">{navOpen ? "Close menu" : "Open menu"}</span>
        </button>
        <img
          src={logoMobile}
          alt="CHANGI airport group"
          className="block h-7 w-auto object-contain"
        />
      </header>

      {navOpen && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-[rgba(18,18,18,0.4)] desktop:hidden"
          onClick={() => setNavOpen(false)}
        />
      )}

      <div
        id="tempo-sidenav"
        className={cn(
          "fixed inset-y-0 left-0 z-50 h-full transition-transform duration-200 print:hidden",
          "desktop:static desktop:z-0 desktop:w-auto desktop:translate-x-0",
          onLatest && "w-full",
          navOpen ? "translate-x-0" : "-translate-x-full desktop:translate-x-0",
        )}
      >
        <SideNav
          onNavigate={() => setNavOpen(false)}
          collapsed={navCollapsed}
          onToggleCollapse={() => setNavCollapsed((v) => !v)}
        />
      </div>

      <main
        className={cn(
          chatFill
            ? "flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-grey-25 p-0"
            : "min-w-0 flex-1 px-4 tablet:px-8",
          !chatFill && (usesV36Chrome(location.pathname) ? "desktop:px-8" : "desktop:px-10"),
          !chatFill && (figmaFull ? "overflow-visible" : "overflow-y-auto overflow-x-hidden"),
          !chatFill && chatWash && "relative",
        )}
      >
        {chatFill ? (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="h-14 shrink-0 print:hidden desktop:hidden" aria-hidden />
            <Outlet />
          </div>
        ) : (
          <>
            {chatWash ? (
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-[40rem] bg-[linear-gradient(186deg,var(--color-purple-100)_30%,var(--color-purple-200)_100%)]"
                style={{
                  WebkitMaskImage: "linear-gradient(to bottom, #000 0%, #000 68%, transparent 100%)",
                  maskImage: "linear-gradient(to bottom, #000 0%, #000 68%, transparent 100%)",
                }}
              />
            ) : null}
            <div className={cn(chatWash && "relative z-[1]")}>
              <div className="h-14 shrink-0 print:hidden desktop:hidden" aria-hidden />
              <Outlet />
            </div>
          </>
        )}
      </main>
      {!figmaFull && !onLatest && (
        <div className="hidden h-full print:hidden desktop:contents">
          <AssistantPanel />
        </div>
      )}
    </div>
  );
}
