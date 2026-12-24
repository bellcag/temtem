/** Standalone GitHub Pages folder `/v35/` (or older `/v34/`…`/v32/`). Does not change older folders. */
export const TEMPO_CUT = import.meta.env.VITE_TEMPO_CUT || "";
export const CUT_STANDALONE = Boolean(TEMPO_CUT);
/** @deprecated use CUT_STANDALONE */
export const V32_STANDALONE = CUT_STANDALONE;

export const V50_HOME_HREF = "/home-v50";
export const V50_PROCESS_HREF = "/process-v50";
export const V50_WORKS_HREF = "/works-v50";
export const V50_SETTINGS_HREF = "/settings-v50";
export const V50_CHAT_HREF = "/chat-v50";

export const V52_HOME_HREF = "/home-v52";
export const V52_PROCESS_HREF = "/process-v52";
export const V52_WORKS_HREF = "/works-v52";
export const V52_SETTINGS_HREF = "/settings-v52";
export const V52_CHAT_HREF = "/chat-v52";

export const V53_HOME_HREF = "/home-v53";
export const V53_PROCESS_HREF = "/process-v53";
export const V53_WORKS_HREF = "/works-v53";
export const V53_SETTINGS_HREF = "/settings-v53";
export const V53_CHAT_HREF = "/chat-v53";

export const V54_HOME_HREF = "/home-v54";
export const V54_PROCESS_HREF = "/process-v54";
export const V54_WORKS_HREF = "/works-v54";
export const V54_SETTINGS_HREF = "/settings-v54";
export const V54_CHAT_HREF = "/chat-v54";

export const V55_HOME_HREF = "/home-v55";
export const V55_PROCESS_HREF = "/process-v55";
export const V55_WORKS_HREF = "/works-v55";
export const V55_SETTINGS_HREF = "/settings-v55";
export const V55_CHAT_HREF = "/chat-v55";

export const V49_HOME_HREF = "/home-v49";
export const V49_PROCESS_HREF = "/process-v49";
export const V49_WORKS_HREF = "/works-v49";
export const V49_SETTINGS_HREF = "/settings-v49";
export const V49_CHAT_HREF = "/chat-v49";

export const V48_HOME_HREF = "/home-v48";
export const V48_PROCESS_HREF = "/process-v48";
export const V48_WORKS_HREF = "/works-v48";
export const V48_SETTINGS_HREF = "/settings-v48";
export const V48_CHAT_HREF = "/chat-v48";

export const V47_HOME_HREF = "/home-v47";
export const V47_PROCESS_HREF = "/process-v47";
export const V47_WORKS_HREF = "/works-v47";
export const V47_SETTINGS_HREF = "/settings-v47";
export const V47_CHAT_HREF = "/chat-v47";

export const V46_HOME_HREF = "/home-v46";
export const V46_PROCESS_HREF = "/process-v46";
export const V46_WORKS_HREF = "/works-v46";
export const V46_SETTINGS_HREF = "/settings-v46";
export const V46_CHAT_HREF = "/chat-v46";

export const V45_HOME_HREF = "/home-v45";
export const V45_PROCESS_HREF = "/process-v45";
export const V45_WORKS_HREF = "/works-v45";
export const V45_SETTINGS_HREF = "/settings-v45";
export const V45_CHAT_HREF = "/chat-v45";

export const V44_HOME_HREF = "/home-v44";
export const V44_PROCESS_HREF = "/process-v44";
export const V44_WORKS_HREF = "/works-v44";
export const V44_SETTINGS_HREF = "/settings-v44";
export const V44_CHAT_HREF = "/chat-v44";

export const V43_HOME_HREF = "/home-v43";
export const V43_PROCESS_HREF = "/process-v43";
export const V43_WORKS_HREF = "/works-v43";
export const V43_SETTINGS_HREF = "/settings-v43";
export const V43_CHAT_HREF = "/chat-v43";

export const V42_HOME_HREF = "/home-v42";
export const V42_PROCESS_HREF = "/process-v42";
export const V42_WORKS_HREF = "/works-v42";
export const V42_SETTINGS_HREF = "/settings-v42";
export const V42_CHAT_HREF = "/chat-v42";

export const V41_HOME_HREF = "/home-v41";
export const V41_PROCESS_HREF = "/process-v41";
export const V41_WORKS_HREF = "/works-v41";
export const V41_SETTINGS_HREF = "/settings-v41";
export const V41_CHAT_HREF = "/chat-v41";

export const V40_HOME_HREF = "/home-v40";
export const V40_PROCESS_HREF = "/process-v40";
export const V40_WORKS_HREF = "/works-v40";
export const V40_SETTINGS_HREF = "/settings-v40";

export const V39_HOME_HREF = "/home-v39";
export const V39_PROCESS_HREF = "/process-v39";
export const V39_WORKS_HREF = "/works-v39";
export const V39_SETTINGS_HREF = "/settings-v39";

export const V38_HOME_HREF = "/home-v38";
export const V38_PROCESS_HREF = "/process-v38";
export const V38_WORKS_HREF = "/works-v38";

export const V37_HOME_HREF = "/home-v37";
export const V37_PROCESS_HREF = "/process-v37";
export const V37_WORKS_HREF = "/works-v37";

export const V36_HOME_HREF = "/home-v36";
export const V36_PROCESS_HREF = "/process-v36";
export const V36_WORKS_HREF = "/works-v36";

export const V35_HOME_HREF = "/home-v35";
export const V35_PROCESS_HREF = "/process-v35";
export const V35_WORKS_HREF = "/works-v35";

export const V34_HOME_HREF = "/home-v34";
export const V34_PROCESS_HREF = "/process-v34";
export const V34_WORKS_HREF = "/works-v34";

const V33_HOME_HREF = "/home-v33";
const V33_PROCESS_HREF = "/process-v33";
const V33_WORKS_HREF = "/works-v33";

/** Live cut in local (and when VITE_TEMPO_CUT is unset). Standalone Pages builds use TEMPO_CUT. */
export const V31_HOME_HREF = CUT_STANDALONE
  ? `/home-${TEMPO_CUT}`
  : V34_HOME_HREF;
export const V31_PROCESS_HREF = CUT_STANDALONE
  ? `/process-${TEMPO_CUT}`
  : V34_PROCESS_HREF;
export const V31_WORKS_HREF = CUT_STANDALONE
  ? `/works-${TEMPO_CUT}`
  : V34_WORKS_HREF;

/** Drop the Pages base (`/temtem/v35`) so cut checks see `/works-v35`, not the hosted path. */
function stripBase(pathname: string) {
  const base = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");
  if (!base || base === "/") return pathname || "/";
  if (pathname === base) return "/";
  if (pathname.startsWith(`${base}/`)) return pathname.slice(base.length) || "/";
  return pathname || "/";
}

function pathIsCut(pathname: string, href: string) {
  const path = stripBase(pathname);
  return path === href || path.startsWith(`${href}/`);
}

type CutId = "v31" | "v32" | "v33" | "v34" | "v35" | "v36" | "v37" | "v38" | "v39" | "v40" | "v41" | "v42" | "v43" | "v44" | "v45" | "v46" | "v47" | "v48" | "v49" | "v50" | "v52" | "v53" | "v54" | "v55";

const CUT_MEMORY = "tempo:last-cut";
const CUT_IDS: CutId[] = ["v31", "v32", "v33", "v34", "v35", "v36", "v37", "v38", "v39", "v40", "v41", "v42", "v43", "v44", "v45", "v46", "v47", "v48", "v49", "v50", "v52", "v53", "v54", "v55"];

function isCutId(value: string | null | undefined): value is CutId {
  return Boolean(value && CUT_IDS.includes(value as CutId));
}

function readRememberedCut(): CutId | "" {
  if (typeof window === "undefined") return "";
  try {
    const stored = window.sessionStorage.getItem(CUT_MEMORY);
    return isCutId(stored) ? stored : "";
  } catch {
    return "";
  }
}

function writeRememberedCut(id: CutId) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(CUT_MEMORY, id);
  } catch {
    /* ignore */
  }
}

function olderPreviewPath(pathname: string) {
  const path = stripBase(pathname);
  return (
    path.startsWith("/home-v29") ||
    path.startsWith("/chat-v29") ||
    path.startsWith("/home-v30") ||
    path.startsWith("/process-v26") ||
    path.startsWith("/works-v26") ||
    path.startsWith("/process-v27") ||
    path.startsWith("/works-v27") ||
    path.startsWith("/process-v28") ||
    path.startsWith("/works-v28")
  );
}

function strictCutId(pathname: string): CutId | "" {
  if (
    pathIsCut(pathname, V55_HOME_HREF) ||
    pathIsCut(pathname, V55_PROCESS_HREF) ||
    pathIsCut(pathname, V55_WORKS_HREF) ||
    pathIsCut(pathname, V55_SETTINGS_HREF) ||
    pathIsCut(pathname, V55_CHAT_HREF)
  ) {
    return "v55";
  }
  if (
    pathIsCut(pathname, V54_HOME_HREF) ||
    pathIsCut(pathname, V54_PROCESS_HREF) ||
    pathIsCut(pathname, V54_WORKS_HREF) ||
    pathIsCut(pathname, V54_SETTINGS_HREF) ||
    pathIsCut(pathname, V54_CHAT_HREF)
  ) {
    return "v54";
  }
  if (
    pathIsCut(pathname, V53_HOME_HREF) ||
    pathIsCut(pathname, V53_PROCESS_HREF) ||
    pathIsCut(pathname, V53_WORKS_HREF) ||
    pathIsCut(pathname, V53_SETTINGS_HREF) ||
    pathIsCut(pathname, V53_CHAT_HREF)
  ) {
    return "v53";
  }
  if (
    pathIsCut(pathname, V52_HOME_HREF) ||
    pathIsCut(pathname, V52_PROCESS_HREF) ||
    pathIsCut(pathname, V52_WORKS_HREF) ||
    pathIsCut(pathname, V52_SETTINGS_HREF) ||
    pathIsCut(pathname, V52_CHAT_HREF)
  ) {
    return "v52";
  }
  if (
    pathIsCut(pathname, V50_HOME_HREF) ||
    pathIsCut(pathname, V50_PROCESS_HREF) ||
    pathIsCut(pathname, V50_WORKS_HREF) ||
    pathIsCut(pathname, V50_SETTINGS_HREF) ||
    pathIsCut(pathname, V50_CHAT_HREF)
  ) {
    return "v50";
  }
  if (
    pathIsCut(pathname, V49_HOME_HREF) ||
    pathIsCut(pathname, V49_PROCESS_HREF) ||
    pathIsCut(pathname, V49_WORKS_HREF) ||
    pathIsCut(pathname, V49_SETTINGS_HREF) ||
    pathIsCut(pathname, V49_CHAT_HREF)
  ) {
    return "v49";
  }
  if (
    pathIsCut(pathname, V48_HOME_HREF) ||
    pathIsCut(pathname, V48_PROCESS_HREF) ||
    pathIsCut(pathname, V48_WORKS_HREF) ||
    pathIsCut(pathname, V48_SETTINGS_HREF) ||
    pathIsCut(pathname, V48_CHAT_HREF)
  ) {
    return "v48";
  }
  if (
    pathIsCut(pathname, V47_HOME_HREF) ||
    pathIsCut(pathname, V47_PROCESS_HREF) ||
    pathIsCut(pathname, V47_WORKS_HREF) ||
    pathIsCut(pathname, V47_SETTINGS_HREF) ||
    pathIsCut(pathname, V47_CHAT_HREF)
  ) {
    return "v47";
  }
  if (
    pathIsCut(pathname, V46_HOME_HREF) ||
    pathIsCut(pathname, V46_PROCESS_HREF) ||
    pathIsCut(pathname, V46_WORKS_HREF) ||
    pathIsCut(pathname, V46_SETTINGS_HREF) ||
    pathIsCut(pathname, V46_CHAT_HREF)
  ) {
    return "v46";
  }
  if (
    pathIsCut(pathname, V45_HOME_HREF) ||
    pathIsCut(pathname, V45_PROCESS_HREF) ||
    pathIsCut(pathname, V45_WORKS_HREF) ||
    pathIsCut(pathname, V45_SETTINGS_HREF) ||
    pathIsCut(pathname, V45_CHAT_HREF)
  ) {
    return "v45";
  }
  if (
    pathIsCut(pathname, V44_HOME_HREF) ||
    pathIsCut(pathname, V44_PROCESS_HREF) ||
    pathIsCut(pathname, V44_WORKS_HREF) ||
    pathIsCut(pathname, V44_SETTINGS_HREF) ||
    pathIsCut(pathname, V44_CHAT_HREF)
  ) {
    return "v44";
  }
  if (
    pathIsCut(pathname, V43_HOME_HREF) ||
    pathIsCut(pathname, V43_PROCESS_HREF) ||
    pathIsCut(pathname, V43_WORKS_HREF) ||
    pathIsCut(pathname, V43_SETTINGS_HREF) ||
    pathIsCut(pathname, V43_CHAT_HREF)
  ) {
    return "v43";
  }
  if (
    pathIsCut(pathname, V42_HOME_HREF) ||
    pathIsCut(pathname, V42_PROCESS_HREF) ||
    pathIsCut(pathname, V42_WORKS_HREF) ||
    pathIsCut(pathname, V42_SETTINGS_HREF) ||
    pathIsCut(pathname, V42_CHAT_HREF)
  ) {
    return "v42";
  }
  if (
    pathIsCut(pathname, V41_HOME_HREF) ||
    pathIsCut(pathname, V41_PROCESS_HREF) ||
    pathIsCut(pathname, V41_WORKS_HREF) ||
    pathIsCut(pathname, V41_SETTINGS_HREF) ||
    pathIsCut(pathname, V41_CHAT_HREF)
  ) {
    return "v41";
  }
  if (
    pathIsCut(pathname, V40_HOME_HREF) ||
    pathIsCut(pathname, V40_PROCESS_HREF) ||
    pathIsCut(pathname, V40_WORKS_HREF) ||
    pathIsCut(pathname, V40_SETTINGS_HREF)
  ) {
    return "v40";
  }
  if (
    pathIsCut(pathname, V39_HOME_HREF) ||
    pathIsCut(pathname, V39_PROCESS_HREF) ||
    pathIsCut(pathname, V39_WORKS_HREF) ||
    pathIsCut(pathname, V39_SETTINGS_HREF)
  ) {
    return "v39";
  }
  if (
    pathIsCut(pathname, V38_HOME_HREF) ||
    pathIsCut(pathname, V38_PROCESS_HREF) ||
    pathIsCut(pathname, V38_WORKS_HREF)
  ) {
    return "v38";
  }
  if (
    pathIsCut(pathname, V37_HOME_HREF) ||
    pathIsCut(pathname, V37_PROCESS_HREF) ||
    pathIsCut(pathname, V37_WORKS_HREF)
  ) {
    return "v37";
  }
  if (
    pathIsCut(pathname, V36_HOME_HREF) ||
    pathIsCut(pathname, V36_PROCESS_HREF) ||
    pathIsCut(pathname, V36_WORKS_HREF)
  ) {
    return "v36";
  }
  if (
    pathIsCut(pathname, V35_HOME_HREF) ||
    pathIsCut(pathname, V35_PROCESS_HREF) ||
    pathIsCut(pathname, V35_WORKS_HREF)
  ) {
    return "v35";
  }
  if (
    pathIsCut(pathname, V34_HOME_HREF) ||
    pathIsCut(pathname, V34_PROCESS_HREF) ||
    pathIsCut(pathname, V34_WORKS_HREF)
  ) {
    return "v34";
  }
  if (
    pathIsCut(pathname, V33_HOME_HREF) ||
    pathIsCut(pathname, V33_PROCESS_HREF) ||
    pathIsCut(pathname, V33_WORKS_HREF)
  ) {
    return "v33";
  }
  if (
    pathIsCut(pathname, "/home-v32") ||
    pathIsCut(pathname, "/process-v32") ||
    pathIsCut(pathname, "/works-v32")
  ) {
    return "v32";
  }
  if (
    pathIsCut(pathname, "/home-v31") ||
    pathIsCut(pathname, "/process-v31") ||
    pathIsCut(pathname, "/works-v31")
  ) {
    return "v31";
  }
  return "";
}

/** Keep Home / Process / Projects on the cut the user was just in. */
export function rememberCutFromPath(pathname: string) {
  const id = strictCutId(pathname);
  if (id) writeRememberedCut(id);
}

/** Local live cut. Versioned routes stay on their own cut. */
const LIVE_CUT: CutId = "v52";

function cutIdFromPath(pathname: string): CutId {
  if (CUT_STANDALONE && isCutId(TEMPO_CUT)) return TEMPO_CUT;
  const fromPath = strictCutId(pathname);
  if (fromPath) {
    writeRememberedCut(fromPath);
    return fromPath;
  }
  if (olderPreviewPath(pathname)) return "v34";
  const path = stripBase(pathname);
  if (path === "/" || path === "/home" || path === "/process" || path === "/works") {
    writeRememberedCut(LIVE_CUT);
    return LIVE_CUT;
  }
  const remembered = readRememberedCut();
  if (remembered) return remembered;
  return LIVE_CUT;
}

/** Side nav stays on v31–v37 when Documents / Apps / Contacts would otherwise drop to the live v34 routes. */
export function usesV31Nav(pathname: string) {
  if (CUT_STANDALONE) return true;
  if (olderPreviewPath(pathname)) return false;
  return isV31Path(pathname) || Boolean(readRememberedCut());
}

export function isV45Path(pathname: string) {
  if (TEMPO_CUT === "v45") return true;
  return (
    pathIsCut(pathname, V45_HOME_HREF) ||
    pathIsCut(pathname, V45_PROCESS_HREF) ||
    pathIsCut(pathname, V45_WORKS_HREF) ||
    pathIsCut(pathname, V45_SETTINGS_HREF) ||
    pathIsCut(pathname, V45_CHAT_HREF)
  );
}

export function isV46Path(pathname: string) {
  if (TEMPO_CUT === "v46") return true;
  return (
    pathIsCut(pathname, V46_HOME_HREF) ||
    pathIsCut(pathname, V46_PROCESS_HREF) ||
    pathIsCut(pathname, V46_WORKS_HREF) ||
    pathIsCut(pathname, V46_SETTINGS_HREF) ||
    pathIsCut(pathname, V46_CHAT_HREF)
  );
}

export function isV55Path(pathname: string) {
  if (TEMPO_CUT === "v55") return true;
  return (
    pathIsCut(pathname, V55_HOME_HREF) ||
    pathIsCut(pathname, V55_PROCESS_HREF) ||
    pathIsCut(pathname, V55_WORKS_HREF) ||
    pathIsCut(pathname, V55_SETTINGS_HREF) ||
    pathIsCut(pathname, V55_CHAT_HREF)
  );
}

export function isV54Path(pathname: string) {
  if (TEMPO_CUT === "v54") return true;
  return (
    pathIsCut(pathname, V54_HOME_HREF) ||
    pathIsCut(pathname, V54_PROCESS_HREF) ||
    pathIsCut(pathname, V54_WORKS_HREF) ||
    pathIsCut(pathname, V54_SETTINGS_HREF) ||
    pathIsCut(pathname, V54_CHAT_HREF)
  );
}

export function isV53Path(pathname: string) {
  if (TEMPO_CUT === "v53") return true;
  return (
    pathIsCut(pathname, V53_HOME_HREF) ||
    pathIsCut(pathname, V53_PROCESS_HREF) ||
    pathIsCut(pathname, V53_WORKS_HREF) ||
    pathIsCut(pathname, V53_SETTINGS_HREF) ||
    pathIsCut(pathname, V53_CHAT_HREF)
  );
}

/** v53 questionnaire, documents, checks, and guidelines. v54 keeps that data and redraws the results and screening pages. v55 keeps the v50 results chrome and uses the same questionnaire and check mapping. */
export function usesV53Quiz(pathname: string) {
  return isV53Path(pathname) || isV54Path(pathname) || isV55Path(pathname);
}

export function isV52Path(pathname: string) {
  if (TEMPO_CUT === "v52") return true;
  return (
    pathIsCut(pathname, V52_HOME_HREF) ||
    pathIsCut(pathname, V52_PROCESS_HREF) ||
    pathIsCut(pathname, V52_WORKS_HREF) ||
    pathIsCut(pathname, V52_SETTINGS_HREF) ||
    pathIsCut(pathname, V52_CHAT_HREF)
  );
}

export function isV50Path(pathname: string) {
  if (TEMPO_CUT === "v50") return true;
  return (
    pathIsCut(pathname, V50_HOME_HREF) ||
    pathIsCut(pathname, V50_PROCESS_HREF) ||
    pathIsCut(pathname, V50_WORKS_HREF) ||
    pathIsCut(pathname, V50_SETTINGS_HREF) ||
    pathIsCut(pathname, V50_CHAT_HREF)
  );
}

/** v50 screens, also on v52, v53, v54, and v55. v52 keeps that chrome and swaps the tenancy journey sheet. v53 keeps both and swaps the questionnaire results page. v54 keeps v53 data and redraws results and screening. v55 starts as a copy of v50. */
export function usesV50Cut(pathname: string) {
  return isV50Path(pathname) || isV52Path(pathname) || isV53Path(pathname) || isV54Path(pathname) || isV55Path(pathname);
}

export function isV49Path(pathname: string) {
  if (TEMPO_CUT === "v49") return true;
  return (
    pathIsCut(pathname, V49_HOME_HREF) ||
    pathIsCut(pathname, V49_PROCESS_HREF) ||
    pathIsCut(pathname, V49_WORKS_HREF) ||
    pathIsCut(pathname, V49_SETTINGS_HREF) ||
    pathIsCut(pathname, V49_CHAT_HREF)
  );
}

export function isV48Path(pathname: string) {
  if (TEMPO_CUT === "v48") return true;
  return (
    pathIsCut(pathname, V48_HOME_HREF) ||
    pathIsCut(pathname, V48_PROCESS_HREF) ||
    pathIsCut(pathname, V48_WORKS_HREF) ||
    pathIsCut(pathname, V48_SETTINGS_HREF) ||
    pathIsCut(pathname, V48_CHAT_HREF)
  );
}

export function isV47Path(pathname: string) {
  if (TEMPO_CUT === "v47") return true;
  return (
    pathIsCut(pathname, V47_HOME_HREF) ||
    pathIsCut(pathname, V47_PROCESS_HREF) ||
    pathIsCut(pathname, V47_WORKS_HREF) ||
    pathIsCut(pathname, V47_SETTINGS_HREF) ||
    pathIsCut(pathname, V47_CHAT_HREF)
  );
}

/** v46 through v50 chat: clarification, real sources, and the debug download. */
export function usesAskNext(pathname: string) {
  return isV46Path(pathname) || isV47Path(pathname) || isV48Path(pathname) || isV49Path(pathname) || isV50Path(pathname) || isV52Path(pathname) || isV53Path(pathname) || isV54Path(pathname) || isV55Path(pathname);
}

export function isV44Path(pathname: string) {
  if (TEMPO_CUT === "v44") return true;
  return (
    pathIsCut(pathname, V44_HOME_HREF) ||
    pathIsCut(pathname, V44_PROCESS_HREF) ||
    pathIsCut(pathname, V44_WORKS_HREF) ||
    pathIsCut(pathname, V44_SETTINGS_HREF) ||
    pathIsCut(pathname, V44_CHAT_HREF)
  );
}

/** Ask TeMPo AI on the dashboard and in the chat, from v43 through v50. */
export function usesAskCut(pathname: string) {
  return isV43Path(pathname) || isV44Path(pathname) || isV45Path(pathname) || isV46Path(pathname) || isV47Path(pathname) || isV48Path(pathname) || isV49Path(pathname) || isV50Path(pathname) || isV52Path(pathname) || isV53Path(pathname) || isV54Path(pathname) || isV55Path(pathname);
}

export function askChatHref(pathname: string) {
  if (isV55Path(pathname)) return V55_CHAT_HREF;
  if (isV54Path(pathname)) return V54_CHAT_HREF;
  if (isV53Path(pathname)) return V53_CHAT_HREF;
  if (isV52Path(pathname)) return V52_CHAT_HREF;
  if (isV50Path(pathname)) return V50_CHAT_HREF;
  if (isV49Path(pathname)) return V49_CHAT_HREF;
  if (isV48Path(pathname)) return V48_CHAT_HREF;
  if (isV47Path(pathname)) return V47_CHAT_HREF;
  if (isV46Path(pathname)) return V46_CHAT_HREF;
  if (isV45Path(pathname)) return V45_CHAT_HREF;
  return isV44Path(pathname) ? V44_CHAT_HREF : V43_CHAT_HREF;
}

export function isV43Path(pathname: string) {
  if (TEMPO_CUT === "v43") return true;
  return (
    pathIsCut(pathname, V43_HOME_HREF) ||
    pathIsCut(pathname, V43_PROCESS_HREF) ||
    pathIsCut(pathname, V43_WORKS_HREF) ||
    pathIsCut(pathname, V43_SETTINGS_HREF) ||
    pathIsCut(pathname, V43_CHAT_HREF)
  );
}

export function isV42Path(pathname: string) {
  if (TEMPO_CUT === "v42") return true;
  return (
    pathIsCut(pathname, V42_HOME_HREF) ||
    pathIsCut(pathname, V42_PROCESS_HREF) ||
    pathIsCut(pathname, V42_WORKS_HREF) ||
    pathIsCut(pathname, V42_SETTINGS_HREF) ||
    pathIsCut(pathname, V42_CHAT_HREF)
  );
}

/** v41 product behaviour, also on v42, v43, v44, and v45. Later cuts change the chat and the menu. */
export function usesV41Cut(pathname: string) {
  return isV41Path(pathname) || isV42Path(pathname) || isV43Path(pathname) || isV44Path(pathname) || isV45Path(pathname) || isV46Path(pathname) || isV47Path(pathname) || isV48Path(pathname) || isV49Path(pathname) || isV50Path(pathname) || isV52Path(pathname) || isV53Path(pathname) || isV54Path(pathname) || isV55Path(pathname);
}

export function isV41Path(pathname: string) {
  if (TEMPO_CUT === "v41") return true;
  return (
    pathIsCut(pathname, V41_HOME_HREF) ||
    pathIsCut(pathname, V41_PROCESS_HREF) ||
    pathIsCut(pathname, V41_WORKS_HREF) ||
    pathIsCut(pathname, V41_SETTINGS_HREF) ||
    pathIsCut(pathname, V41_CHAT_HREF)
  );
}

/** v41 routes, and Documents / Contacts while the session is still on v41. */
export function isV41Session(pathname: string) {
  if (TEMPO_CUT === "v41") return true;
  if (isV41Path(pathname)) return true;
  if (olderPreviewPath(pathname)) return false;
  if (strictCutId(pathname)) return false;
  return readRememberedCut() === "v41";
}

/** v40 journey and projects, also on v41. The v41 menu is the only difference. */
export function usesV40Cut(pathname: string) {
  return isV40Path(pathname) || usesV41Cut(pathname);
}

export function isV40Path(pathname: string) {
  if (TEMPO_CUT === "v40") return true;
  return (
    pathIsCut(pathname, V40_HOME_HREF) ||
    pathIsCut(pathname, V40_PROCESS_HREF) ||
    pathIsCut(pathname, V40_WORKS_HREF) ||
    pathIsCut(pathname, V40_SETTINGS_HREF)
  );
}

export function isV39Path(pathname: string) {
  if (TEMPO_CUT === "v39") return true;
  return (
    pathIsCut(pathname, V39_HOME_HREF) ||
    pathIsCut(pathname, V39_PROCESS_HREF) ||
    pathIsCut(pathname, V39_WORKS_HREF) ||
    pathIsCut(pathname, V39_SETTINGS_HREF)
  );
}

/** v38 Projects, also on v39, v40, and v41. v40 and v41 Tenancy Journey use the latest sheet. */
export function usesV38Modules(pathname: string) {
  return isV38Path(pathname) || isV39Path(pathname) || isV40Path(pathname) || usesV41Cut(pathname);
}

export function isV38Path(pathname: string) {
  if (TEMPO_CUT === "v38") return true;
  return (
    pathIsCut(pathname, V38_HOME_HREF) ||
    pathIsCut(pathname, V38_PROCESS_HREF) ||
    pathIsCut(pathname, V38_WORKS_HREF)
  );
}

export function isV37Path(pathname: string) {
  if (TEMPO_CUT === "v37") return true;
  return (
    pathIsCut(pathname, V37_HOME_HREF) ||
    pathIsCut(pathname, V37_PROCESS_HREF) ||
    pathIsCut(pathname, V37_WORKS_HREF)
  );
}

/** v37 behaviour, also on v38, v39, v40, and v41. v37 routes themselves stay on isV37Path. */
export function usesV37Cut(pathname: string) {
  return isV37Path(pathname) || isV38Path(pathname) || isV39Path(pathname) || isV40Path(pathname) || usesV41Cut(pathname);
}

/** v36 layout. v37 and v38 use the same chrome. */
export function usesV36Chrome(pathname: string) {
  return isV36Path(pathname) || usesV37Cut(pathname);
}

export function isV36Path(pathname: string) {
  if (TEMPO_CUT === "v36") return true;
  return (
    pathIsCut(pathname, V36_HOME_HREF) ||
    pathIsCut(pathname, V36_PROCESS_HREF) ||
    pathIsCut(pathname, V36_WORKS_HREF)
  );
}

export function isV35Path(pathname: string) {
  if (TEMPO_CUT === "v35") return true;
  return (
    pathIsCut(pathname, V35_HOME_HREF) ||
    pathIsCut(pathname, V35_PROCESS_HREF) ||
    pathIsCut(pathname, V35_WORKS_HREF)
  );
}

/** v35 screens, also on v36, v37, and v38. Requirement-update notices stay on v35 only. */
export function usesV35Flow(pathname: string) {
  return isV35Path(pathname) || isV36Path(pathname) || usesV37Cut(pathname);
}

export function isV34Path(pathname: string) {
  if (isV35Path(pathname)) return false;
  if (TEMPO_CUT === "v34") return true;
  return (
    pathIsCut(pathname, V34_HOME_HREF) ||
    pathIsCut(pathname, V34_PROCESS_HREF) ||
    pathIsCut(pathname, V34_WORKS_HREF)
  );
}

export function isV33Path(pathname: string) {
  if (isV35Path(pathname) || isV34Path(pathname)) return false;
  if (TEMPO_CUT === "v33") return true;
  return (
    pathIsCut(pathname, V33_HOME_HREF) ||
    pathIsCut(pathname, V33_PROCESS_HREF) ||
    pathIsCut(pathname, V33_WORKS_HREF)
  );
}

export function isV31Path(pathname: string) {
  if (CUT_STANDALONE) return true;
  return (
    pathIsCut(pathname, "/home-v31") ||
    pathIsCut(pathname, "/process-v31") ||
    pathIsCut(pathname, "/works-v31") ||
    pathIsCut(pathname, "/home-v32") ||
    pathIsCut(pathname, "/process-v32") ||
    pathIsCut(pathname, "/works-v32") ||
    pathIsCut(pathname, V33_HOME_HREF) ||
    pathIsCut(pathname, V33_PROCESS_HREF) ||
    pathIsCut(pathname, V33_WORKS_HREF) ||
    pathIsCut(pathname, V34_HOME_HREF) ||
    pathIsCut(pathname, V34_PROCESS_HREF) ||
    pathIsCut(pathname, V34_WORKS_HREF) ||
    pathIsCut(pathname, V35_HOME_HREF) ||
    pathIsCut(pathname, V35_PROCESS_HREF) ||
    pathIsCut(pathname, V35_WORKS_HREF) ||
    pathIsCut(pathname, V36_HOME_HREF) ||
    pathIsCut(pathname, V36_PROCESS_HREF) ||
    pathIsCut(pathname, V36_WORKS_HREF) ||
    pathIsCut(pathname, V37_HOME_HREF) ||
    pathIsCut(pathname, V37_PROCESS_HREF) ||
    pathIsCut(pathname, V37_WORKS_HREF) ||
    pathIsCut(pathname, V38_HOME_HREF) ||
    pathIsCut(pathname, V38_PROCESS_HREF) ||
    pathIsCut(pathname, V38_WORKS_HREF) ||
    pathIsCut(pathname, V39_HOME_HREF) ||
    pathIsCut(pathname, V39_PROCESS_HREF) ||
    pathIsCut(pathname, V39_WORKS_HREF) ||
    pathIsCut(pathname, V39_SETTINGS_HREF) ||
    pathIsCut(pathname, V40_HOME_HREF) ||
    pathIsCut(pathname, V40_PROCESS_HREF) ||
    pathIsCut(pathname, V40_WORKS_HREF) ||
    pathIsCut(pathname, V40_SETTINGS_HREF) ||
    pathIsCut(pathname, V41_HOME_HREF) ||
    pathIsCut(pathname, V41_PROCESS_HREF) ||
    pathIsCut(pathname, V41_WORKS_HREF) ||
    pathIsCut(pathname, V41_SETTINGS_HREF) ||
    pathIsCut(pathname, V41_CHAT_HREF) ||
    pathIsCut(pathname, V42_HOME_HREF) ||
    pathIsCut(pathname, V42_PROCESS_HREF) ||
    pathIsCut(pathname, V42_WORKS_HREF) ||
    pathIsCut(pathname, V42_SETTINGS_HREF) ||
    pathIsCut(pathname, V42_CHAT_HREF) ||
    pathIsCut(pathname, V43_HOME_HREF) ||
    pathIsCut(pathname, V43_PROCESS_HREF) ||
    pathIsCut(pathname, V43_WORKS_HREF) ||
    pathIsCut(pathname, V43_SETTINGS_HREF) ||
    pathIsCut(pathname, V43_CHAT_HREF) ||
    pathIsCut(pathname, V44_HOME_HREF) ||
    pathIsCut(pathname, V44_PROCESS_HREF) ||
    pathIsCut(pathname, V44_WORKS_HREF) ||
    pathIsCut(pathname, V44_SETTINGS_HREF) ||
    pathIsCut(pathname, V44_CHAT_HREF) ||
    pathIsCut(pathname, V45_HOME_HREF) ||
    pathIsCut(pathname, V45_PROCESS_HREF) ||
    pathIsCut(pathname, V45_WORKS_HREF) ||
    pathIsCut(pathname, V45_SETTINGS_HREF) ||
    pathIsCut(pathname, V45_CHAT_HREF) ||
    pathIsCut(pathname, V46_HOME_HREF) ||
    pathIsCut(pathname, V46_PROCESS_HREF) ||
    pathIsCut(pathname, V46_WORKS_HREF) ||
    pathIsCut(pathname, V46_SETTINGS_HREF) ||
    pathIsCut(pathname, V46_CHAT_HREF) ||
    pathIsCut(pathname, V47_HOME_HREF) ||
    pathIsCut(pathname, V47_PROCESS_HREF) ||
    pathIsCut(pathname, V47_WORKS_HREF) ||
    pathIsCut(pathname, V47_SETTINGS_HREF) ||
    pathIsCut(pathname, V47_CHAT_HREF) ||
    pathIsCut(pathname, V48_HOME_HREF) ||
    pathIsCut(pathname, V48_PROCESS_HREF) ||
    pathIsCut(pathname, V48_WORKS_HREF) ||
    pathIsCut(pathname, V48_SETTINGS_HREF) ||
    pathIsCut(pathname, V48_CHAT_HREF) ||
    pathIsCut(pathname, V50_HOME_HREF) ||
    pathIsCut(pathname, V50_PROCESS_HREF) ||
    pathIsCut(pathname, V50_WORKS_HREF) ||
    pathIsCut(pathname, V50_SETTINGS_HREF) ||
    pathIsCut(pathname, V50_CHAT_HREF) ||
    pathIsCut(pathname, V52_HOME_HREF) ||
    pathIsCut(pathname, V52_PROCESS_HREF) ||
    pathIsCut(pathname, V52_WORKS_HREF) ||
    pathIsCut(pathname, V52_SETTINGS_HREF) ||
    pathIsCut(pathname, V52_CHAT_HREF) ||
    pathIsCut(pathname, V53_HOME_HREF) ||
    pathIsCut(pathname, V53_PROCESS_HREF) ||
    pathIsCut(pathname, V53_WORKS_HREF) ||
    pathIsCut(pathname, V53_SETTINGS_HREF) ||
    pathIsCut(pathname, V53_CHAT_HREF) ||
    pathIsCut(pathname, V54_HOME_HREF) ||
    pathIsCut(pathname, V54_PROCESS_HREF) ||
    pathIsCut(pathname, V54_WORKS_HREF) ||
    pathIsCut(pathname, V54_SETTINGS_HREF) ||
    pathIsCut(pathname, V54_CHAT_HREF) ||
    pathIsCut(pathname, V55_HOME_HREF) ||
    pathIsCut(pathname, V55_PROCESS_HREF) ||
    pathIsCut(pathname, V55_WORKS_HREF) ||
    pathIsCut(pathname, V55_SETTINGS_HREF) ||
    pathIsCut(pathname, V55_CHAT_HREF)
  );
}

/** Stay on the same cut the user is already in. Unversioned Home, Process, and Projects open v52. */
export function cutHomeHref(pathname: string) {
  return `/home-${cutIdFromPath(pathname)}`;
}

export function cutProcessHref(pathname: string) {
  return `/process-${cutIdFromPath(pathname)}`;
}

export function cutWorksHref(pathname: string) {
  return `/works-${cutIdFromPath(pathname)}`;
}

function browserPathname() {
  return typeof window !== "undefined" ? window.location.pathname : "";
}

function activeHomeHref() {
  return cutHomeHref(browserPathname());
}

function activeProcessHref() {
  return cutProcessHref(browserPathname());
}

function activeWorksHref() {
  return cutWorksHref(browserPathname());
}

export function worksV31Href(params?: { work?: string }) {
  const base = activeWorksHref();
  const search = new URLSearchParams();
  if (params?.work) search.set("work", params.work);
  const q = search.toString();
  return q ? `${base}?${q}` : base;
}

export function worksV34Href(params?: { work?: string; result?: string; permit?: boolean }) {
  const search = new URLSearchParams();
  if (params?.work) search.set("work", params.work);
  if (params?.result) search.set("result", params.result);
  if (params?.permit) {
    search.set("tab", "pack");
    search.set("apply", "upload");
  }
  const q = search.toString();
  return q ? `${V34_WORKS_HREF}?${q}` : V34_WORKS_HREF;
}

export function worksV35Href(params?: { work?: string; result?: string; permit?: boolean }) {
  const search = new URLSearchParams();
  if (params?.work) search.set("work", params.work);
  if (params?.result) search.set("result", params.result);
  if (params?.permit) {
    search.set("tab", "pack");
    search.set("apply", "upload");
  }
  const q = search.toString();
  return q ? `${V35_WORKS_HREF}?${q}` : V35_WORKS_HREF;
}

export function processV31Href(params?: {
  phase?: string;
  who?: string;
  chapter?: string;
}) {
  const base = activeProcessHref();
  const search = new URLSearchParams();
  if (params?.phase) search.set("phase", params.phase);
  if (params?.who) search.set("who", params.who);
  if (params?.chapter) search.set("chapter", params.chapter);
  const q = search.toString();
  return q ? `${base}?${q}` : base;
}

/** Keep dashboard search / fallbacks inside this cut. */
export function remapV31Href(to: string) {
  const qIndex = to.indexOf("?");
  const path = qIndex === -1 ? to : to.slice(0, qIndex);
  const q = new URLSearchParams(qIndex === -1 ? "" : to.slice(qIndex + 1));
  if (path === "/process" || path.startsWith("/process-")) {
    return processV31Href({
      phase: q.get("phase") ?? undefined,
      who: q.get("who") ?? undefined,
      chapter: q.get("chapter") ?? undefined,
    });
  }
  if (path === "/works" || path.startsWith("/works-")) {
    return worksV31Href(q.get("work") ? { work: q.get("work")! } : undefined);
  }
  if (path === "/home" || path.startsWith("/home-")) {
    return activeHomeHref();
  }
  return to;
}
