/** Reply layouts for Ask TeMPo AI (v46 and v47). Strings in blocks may use **bold**. */

export type AskLayout = "fact" | "checklist" | "steps" | "conditional" | "figures" | "combined";

export type AskBlock =
  | { type: "text"; text: string }
  | { type: "verdict"; verdict: "Yes" | "It depends" }
  | { type: "list"; title?: string; items: string[] }
  | { type: "steps"; items: { title: string; text?: string }[] }
  | { type: "paths"; items: { title: string; text: string }[] }
  | { type: "figure"; value: string; label: string }
  | { type: "table"; columns: [string, string]; rows: [string, string][] }
  | { type: "note"; text: string }
  | { type: "action"; label: string; to: "projects" }
  | { type: "section"; title: string; blocks: AskBlock[]; source: number };

/**
 * `[[0,1]]` at the end of a string cites sources by index: 0 is the matched row, then each `also` row.
 * The first index names the pill. A shape with no marker gets `[[0]]` after its lead.
 */
export type AskShape = {
  layout: Exclude<AskLayout, "combined">;
  lead: string;
  blocks: AskBlock[];
  followUps?: string[];
  also?: string[];
};

export const CITE_MARK = /\s*\[\[(\d+(?:,\d+)*)\]\]/g;

export function stripCites(value: string) {
  return value.replace(CITE_MARK, "");
}

export function hasCites(shape: Pick<AskShape, "lead" | "blocks">) {
  return [shape.lead, ...plainBlocks(shape.blocks, false)].some((value) => /\[\[\d/.test(value));
}

export function mapText(blocks: AskBlock[], fn: (value: string) => string): AskBlock[] {
  return blocks.map((block): AskBlock => {
    switch (block.type) {
      case "text":
      case "note":
        return { ...block, text: fn(block.text) };
      case "list":
        return { ...block, items: block.items.map(fn) };
      case "steps":
        return { ...block, items: block.items.map((item) => ({ ...item, text: item.text && fn(item.text) })) };
      case "paths":
        return { ...block, items: block.items.map((item) => ({ ...item, text: fn(item.text) })) };
      case "figure":
        return { ...block, label: fn(block.label) };
      case "section":
        return { ...block, blocks: mapText(block.blocks, fn) };
      default:
        return block;
    }
  });
}

export function shiftCites(value: string, offset: number) {
  return value.replace(CITE_MARK, (mark, list: string) => mark.replace(list, list.split(",").map((index) => Number(index) + offset).join(",")));
}

export const LAYOUT_LABELS: Record<AskLayout, string> = {
  fact: "Short fact",
  checklist: "Checklist",
  steps: "Steps",
  conditional: "Yes or no with conditions",
  figures: "Numbers or limits",
  combined: "Combined answer",
};

const STAFF_TRAINING: AskBlock = {
  type: "table",
  columns: ["Staff", "Training"],
  rows: [
    ["New to the airport", "RiCE + COP"],
    ["Existing or returning", "RiCE + CRP"],
  ],
};

export const FAQ_SHAPES: Record<string, AskShape> = {
  "faq-1": {
    layout: "steps",
    lead: "Four steps take you from the kick-off meeting to the start of works.",
    blocks: [
      {
        type: "steps",
        items: [
          { title: "Attend the kick-off meeting", text: "With the tenant representative, designer, and contractor." },
          { title: "Prepare the design package", text: "The drawings and documents the approval needs." },
          { title: "Get approvals through OneCalendar" },
          { title: "Start once the permit is issued", text: "Please hold off on mobilising, deliveries, and works until the approved Permit-to-Work is issued." },
        ],
      },
      { type: "note", text: "Keep the approved permit documents at the worksite, so they’re ready if asked." },
      { type: "action", label: "Open Projects", to: "projects" },
    ],
    followUps: ["What do I submit for design and works-permit approval?", "Where do I submit drawings and permits?", "What is a Permit-to-Work / Work Permit?"],
  },
  "faq-2": {
    layout: "checklist",
    lead: "You’ll need the preliminary and technical documents that apply to your works. [[0]]",
    also: ["ptw-35", "ptw-10", "ptw-27", "ptw-1"],
    blocks: [
      { type: "list", title: "Design", items: ["Design perspectives", "Layout and elevation drawings", "Material sample board", "Hoarding design"] },
      { type: "list", title: "Contractor and safety", items: ["Contractor details", "Work schedule [[1]]", "Risk assessment [[2]]", "Method statement [[3]]", "Indemnity and undertaking letters [[4]]"] },
      { type: "list", title: "Technical drawings", items: ["Architectural, M&E, fire, and ACMV drawings, where relevant"] },
      { type: "note", text: "Remember to get **QP, PE, or LEW endorsement** where required. A complete submission avoids it being returned and keeps approval on track." },
    ],
    followUps: ["Where do I submit drawings and permits?", "What must a Letter of Indemnity include?", "What must the Risk Assessment include?"],
  },
  "faq-3": {
    layout: "steps",
    lead: "Final drawings and works-permit submissions go through OneCalendar.",
    blocks: [
      {
        type: "steps",
        items: [
          { title: "Download the current forms", text: "From OneCalendar Documents. Your Concession Operations officer-in-charge can confirm the latest version." },
          { title: "Email preliminary drawings for review", text: "Only if you’ve been asked to." },
          { title: "Submit final drawings and permits in OneCalendar" },
        ],
      },
    ],
    followUps: ["What do I submit for design and works-permit approval?", "How long do approvals take?"],
  },
  "faq-4": {
    layout: "conditional",
    lead: "You can appoint your own contractor, subject to CAG requirements.",
    blocks: [
      { type: "verdict", verdict: "Yes" },
      { type: "list", title: "Please make sure the contractor", items: ["Is approved", "Is briefed and follows the safety and site rules", "Has the permits and access it needs"] },
      { type: "note", text: "If the contractor changes, let CAG know." },
    ],
    followUps: ["How do contractors obtain restricted-area or plant-room access?", "What must a Letter of Indemnity include?"],
  },
  "faq-5": {
    layout: "fact",
    lead: "A Permit-to-Work is the formal approval that lets specified works begin safely.",
    blocks: [{ type: "text", text: "Works can start once all applicable drawings are approved **and** a valid permit is issued." }],
    followUps: ["How do I begin renovation or fit-out works?", "What happens if unauthorised work is carried out?"],
  },
  "faq-7": {
    layout: "figures",
    lead: "Hacking and other noisy works have a set window.",
    blocks: [
      { type: "figure", value: "1:00am – 5:00am", label: "Generally the only window for noisy works" },
      { type: "text", text: "They need approval in the relevant work permit, so it helps to plan heavy-item movement and disruptive works early." },
    ],
    followUps: ["Do hot works require a permit?", "How do I arrange loading-bay or delivery access?"],
  },
  "faq-8": {
    layout: "checklist",
    lead: "Approved hoarding goes up before works begin, unless you’ve been advised otherwise. [[0]]",
    also: ["ptw-42", "ptw-55"],
    blocks: [
      { type: "list", title: "The hoarding must be", items: ["Built to the **approved** plan [[1]]", "**Full height**", "**Non-combustible** [[2,0]]"] },
      { type: "list", title: "What to submit", items: ["Hoarding design", "Method statement", "Drawings", "Structural certification, where required [[1]]"] },
      { type: "note", text: "Hoarding graphics and protection measures should follow the approved plan." },
    ],
    followUps: ["What must the Hoarding Plan include?", "What must the Method Statement include?"],
  },
  "faq-9": {
    layout: "conditional",
    lead: "Extra approvals apply when the works may trigger fire alarms or need sprinkler or fire-alarm isolation. [[0]]",
    also: ["ptw-37", "ptw-130"],
    blocks: [
      { type: "verdict", verdict: "Yes" },
      { type: "list", title: "You need", items: ["The relevant **AES isolation permit**", "A **Joint Site Inspection (JSI)**, where required [[1]]"] },
      { type: "note", text: "Remember to upload the completed JSI and supporting plans with the permit application. [[1,2]]" },
    ],
    followUps: ["Do hot works require a permit?", "What must the Sprinkler / Fire Protection Layout Plan include?"],
  },
  "faq-10": {
    layout: "conditional",
    lead: "Cutting, welding, grinding, and similar hot works need hot-works approval. [[0]]",
    also: ["ptw-170"],
    blocks: [
      { type: "verdict", verdict: "Yes" },
      { type: "list", title: "On standby for the whole job", items: ["A qualified **fire patroller** [[1,0]]", "Suitable **fire extinguishers**"] },
    ],
    followUps: ["Do fire-system works require additional approvals?", "When are noisy works allowed?"],
  },
  "faq-12": {
    layout: "fact",
    lead: "Unauthorised works may be stopped, and can lead to delays, penalties, or other action.",
    blocks: [{ type: "note", text: "To avoid this, make sure you have **written approval** before you start." }],
    followUps: ["What is a Permit-to-Work / Work Permit?", "How do I begin renovation or fit-out works?"],
  },
  "faq-13": {
    layout: "steps",
    lead: "Book loading-bay and delivery access in the Access Control and Scheduling System (ACS).",
    blocks: [
      {
        type: "steps",
        items: [
          { title: "Sign in to ACS with your own account" },
          { title: "Request access and reserve an available slot" },
          { title: "Use the approved loading areas", text: "Please protect the common areas during deliveries." },
        ],
      },
      { type: "list", title: "Each request needs", items: ["Delivery date and time", "Vehicle and driver details", "Items", "Duration", "Unit", "Receiving contact"] },
    ],
    followUps: ["What are the key ACS booking rules?", "How much notice is needed for loading-bay access?"],
  },
  "faq-16": {
    layout: "steps",
    lead: "Contractors need approval before they enter restricted areas or plant rooms.",
    blocks: [
      {
        type: "steps",
        items: [
          { title: "Submit the access or plant-room authorisation form", text: "With personnel details, access period, and purpose." },
          { title: "Wait for approval", text: "And any supervisor acknowledgement the form asks for." },
        ],
      },
      { type: "note", text: "Please wait for approval before entering risers or plant rooms, or working on building systems." },
    ],
    followUps: ["Can I appoint my own contractor?", "How do I apply for airport passes?"],
  },
  "faq-18": {
    layout: "conditional",
    lead: "Frontline staff finish Commercial QSM training before they collect an airport pass, where required.",
    blocks: [
      { type: "verdict", verdict: "Yes" },
      STAFF_TRAINING,
    ],
    followUps: ["What training is required and how long is it valid?", "How do I add staff and register training?"],
  },
  "faq-21": {
    layout: "figures",
    lead: "Premises are usually handed over the day before your tenancy starts.",
    blocks: [
      { type: "figure", value: "1 day before", label: "The tenancy start date, unless stated otherwise" },
      { type: "note", text: "At handover, check the site conditions and provisions, then sign the handover form." },
    ],
    followUps: ["What is required before opening?", "What is a Pre-Opening Inspection (POI)?"],
  },
  "faq-22": {
    layout: "checklist",
    lead: "Here’s what needs to be in place before you open. Please hold off opening while any works or approvals are outstanding.",
    blocks: [
      { type: "list", title: "Works", items: ["Renovation works complete", "Approvals in place", "Testing and commissioning done", "Required inspections passed", "Handover items and rectification closed"] },
      { type: "list", title: "Ready to run", items: ["Utilities", "Safety arrangements", "Cleaning", "Required documents"] },
    ],
    followUps: ["What is a Pre-Opening Inspection (POI)?", "Is a Fire Safety Certificate required?", "What if my opening is delayed?"],
  },
  "faq-23": {
    layout: "fact",
    lead: "A Pre-Opening Inspection (POI) confirms the completed works match the approved drawings and safety requirements.",
    blocks: [{ type: "note", text: "You can arrange it once works are **substantially complete**." }],
    followUps: ["What is required before opening?", "Is a Fire Safety Certificate required?"],
  },
  "faq-25": {
    layout: "fact",
    lead: "Tenants engage the service providers for testing and commissioning, before power is turned on.",
    blocks: [{ type: "text", text: "Coordinate the approved schedule with the **LEW** and the required permits." }],
    followUps: ["What is required before opening?", "What must the Single Line Drawing (SLD) include?"],
  },
  "faq-26": {
    layout: "checklist",
    lead: "Let the management team know as soon as you can, so they can help.",
    blocks: [{ type: "list", title: "It helps to include", items: ["The reason", "Revised timeline", "Blockers", "Support you need"] }],
    followUps: ["What is required before opening?", "When will the premises be handed over?"],
  },
  "faq-27": {
    layout: "steps",
    lead: "How you report depends on whether it is urgent.",
    blocks: [
      {
        type: "paths",
        items: [
          { title: "Maintenance issue", text: "Report it through the tenant portal or the designated management channel. Include the unit, what is wrong, when it started, the impact, and photos where useful." },
          { title: "Urgent safety risk", text: "Call the site emergency, operations, or security number right away and follow on-site instructions. Then send a written summary so the team can follow up." },
        ],
      },
    ],
    followUps: ["What if my opening is delayed?", "Who should I contact for QSM, ONE Changi App, Salesforce, and airport-pass support?"],
  },
  "faq-28": {
    layout: "fact",
    lead: "It recognises eligible frontline staff and outlets that meet the training and service standards.",
    blocks: [{ type: "text", text: "Monthly **eCDV incentives** depend on how the outlet performs against QSM metrics." }],
    followUps: ["When is the monthly staff declaration due?", "What training is required and how long is it valid?"],
  },
  "faq-29": {
    layout: "figures",
    lead: "Nominate the person who manages staff registration and training.",
    blocks: [
      { type: "figure", value: "Up to 3", label: "OCA Company Admins per company" },
      { type: "note", text: "If an appointment changes, let QSM know." },
    ],
    followUps: ["How do I add staff and register training?", "When is the monthly staff declaration due?"],
  },
  "faq-30": {
    layout: "steps",
    lead: "Staff accounts and training enrolment both start in ONE Changi CMS.",
    blocks: [
      {
        type: "steps",
        items: [
          { title: "Create the staff accounts", text: "In ONE Changi CMS." },
          { title: "Enrol staff for RiCE and CRP", text: "An OCA Company Admin does this." },
          { title: "COP enrols automatically", text: "For new-to-airport staff, once they complete RiCE." },
        ],
      },
    ],
    followUps: ["Who can be an OCA Company Admin?", "What training is required and how long is it valid?"],
  },
  "faq-31": {
    layout: "figures",
    lead: "RiCE is always required, with COP or CRP depending on the staff member.",
    blocks: [
      { type: "figure", value: "2 years", label: "Training validity" },
      STAFF_TRAINING,
      { type: "note", text: "Re-taking COP as existing or returning staff does **not** renew QSM training." },
    ],
    followUps: ["How do I add staff and register training?", "Is training required before airport-pass collection?"],
  },
  "faq-32": {
    layout: "figures",
    lead: "Declare the previous month in Salesforce between the 1st and the 10th.",
    blocks: [
      { type: "figure", value: "1st – 10th", label: "Of the month after the one you declare" },
      { type: "list", title: "Declare every frontline staff member who", items: ["Worked **at least 16 days** in the declared month", "Has valid training records"] },
    ],
    followUps: ["Can past-month declarations or voucher re-issues be made?", "What is the Commercial QSM incentive programme?"],
  },
  "faq-33": {
    layout: "conditional",
    lead: "They are handled case by case.",
    blocks: [
      { type: "verdict", verdict: "It depends" },
      { type: "list", title: "Reach out to Commercial QSM with", items: ["Company", "Outlet", "Staff full name", "Mobile number", "A clear description of the issue"] },
    ],
    followUps: ["Who should I contact for QSM, ONE Changi App, Salesforce, and airport-pass support?", "When is the monthly staff declaration due?"],
  },
  "faq-34": {
    layout: "figures",
    lead: "Each topic has its own contact.",
    blocks: [
      { type: "figure", value: "8626 8622", label: "ONE Changi App account or login, on WhatsApp" },
      {
        type: "table",
        columns: ["For", "Contact"],
        rows: [
          ["Salesforce technical issues", "Viseo · case@viseo.com"],
          ["QSM process queries", "Commercial QSM · QSM.Commercial@changiairport.com"],
          ["ONE Changi App account or login", "oca.support@changiairport.com"],
          ["RiCE enrolment", "SIRS · CAGQSM@sirs.edu.sg"],
          ["COP or CRP enrolment", "QSM Learning · qsm.learning@changiairport.com"],
          ["Airport passes", "Airport Pass Office · CASAPOGeneral@certisgroup.com · 6214 1565 / 6214 1631"],
        ],
      },
    ],
    followUps: ["How do I apply for airport passes?", "How do I add staff and register training?"],
  },
  "faq-35": {
    layout: "figures",
    lead: "Outlets show printed price tags and issue receipts without being asked.",
    blocks: [
      {
        type: "table",
        columns: ["Outlet", "Price shown"],
        rows: [
          ["Retail", "S$, both with and without GST"],
          ["F&B and services", "Final price, with GST and service charge where they apply"],
        ],
      },
      { type: "note", text: "During a POS outage, use pre-numbered manual receipts and enter the sales into POS once it is back." },
    ],
    followUps: ["What are the BCRS requirements?", "What is required for the annual fire safety declaration?"],
  },
  "faq-36": {
    layout: "fact",
    lead: "Each outlet submits an annual fire-safety declaration within the calendar year.",
    blocks: [{ type: "text", text: "A tenant representative at **manager or supervisor level** completes the online training and submits it." }],
    followUps: ["Is a Fire Safety Certificate required?", "What are the price-tag and receipt requirements?"],
  },
};

const LOI_CHECKLIST: AskShape = {
  layout: "checklist",
  lead: "A Letter of Indemnity passes when it uses the latest form, names the right unit and work period, and is signed and stamped.",
  blocks: [
    { type: "list", title: "Form", items: ["The latest LOI form from **One Calendar**"] },
    {
      type: "list",
      title: "Project details",
      items: [
        "**Contractor:** named",
        "**Project title:** says what type of work it is",
        "**Location:** the unit number, not a general location",
        "**Work period:** date, month, and year, covering the whole One Calendar permit period",
      ],
    },
    {
      type: "list",
      title: "Sign-off",
      items: [
        "Signatures and company stamp",
        "Authorised representative’s name and designation",
        "Witness name, designation, and signature",
        "Date and registered address",
      ],
    },
    { type: "note", text: "**Extension of time:** the scope stays the same. Please upload a valid LOI that covers the extended period." },
  ],
};

const LOI_FIELDS: AskShape = {
  layout: "checklist",
  lead: "Every field on the Letter of Indemnity must be filled in.",
  blocks: [
    { type: "list", title: "Project", items: ["Project title", "Location", "Work period", "Date"] },
    { type: "list", title: "Contractor", items: ["Name of contractor", "Registered address"] },
    {
      type: "list",
      title: "Sign-off",
      items: ["Authorised representative’s name and designation", "Signature and company stamp", "Witness name, designation, and signature"],
    },
  ],
};

const HOARDING_CHECKLIST: AskShape = {
  layout: "checklist",
  lead: "The hoarding plan is checked on its drawings, material, position, and safety.",
  blocks: [
    {
      type: "list",
      title: "Drawings",
      items: [
        "**Structural QP or PE endorsement** (stamp and signature) confirming the hoarding is stable",
        "Front elevation and plan view",
        "The hoarding material and how it is secured",
        "The lease line, and how far the hoarding sits from it",
      ],
    },
    {
      type: "list",
      title: "Material",
      items: [
        "**Non-combustible** partition, normally gypsum board or metal sheet",
        "At least **12mm** thick",
        "Any other material needs AES advice and approval through the CAG project officer",
      ],
    },
    {
      type: "list",
      title: "Position and build",
      items: [
        "No more than **1000mm** from the lease line. Narrow corridors may get less.",
        "Keeps the thoroughfare at its full width",
        "Doors slide or open inward",
        "Secured with suitable counterweights, with the counterweight type shown",
        "Green, grey, or black netting above, secured neatly",
      ],
    },
    {
      type: "list",
      title: "Method and safety",
      items: [
        "A hoarding method statement covering construction, safety features, and anti-dust measures",
        "A fire extinguisher trolley near the exit door, one per 20m² (to confirm)",
      ],
    },
  ],
  followUps: ["What are the hoarding requirements?", "What must the Method Statement include?"],
};

/** Hand-grouped permit checklists. Other documents list their rows as they are. */
export const DOC_SHAPES: Record<string, AskShape> = {
  "Letter of Indemnity (LOI)": LOI_CHECKLIST,
  "Hoarding Plan (Support and Design Layout)": HOARDING_CHECKLIST,
};

export const ROW_SHAPES: Record<string, AskShape> = {
  "ptw-2": LOI_FIELDS,
};

export function shortDocument(document: string) {
  return document.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim();
}

export function plainBlocks(blocks: AskBlock[] = [], clean = true): string[] {
  const strip = (value: string) => (clean ? stripCites(value).replace(/\*\*/g, "") : value);
  return blocks.flatMap((block): string[] => {
    switch (block.type) {
      case "text":
      case "note":
        return [strip(block.text)];
      case "verdict":
        return [block.verdict];
      case "list":
        return [...(block.title ? [`${block.title}:`] : []), ...block.items.map((item) => `- ${strip(item)}`)];
      case "steps":
        return block.items.map((item, index) => `${index + 1}. ${item.title}${item.text ? ` — ${strip(item.text)}` : ""}`);
      case "paths":
        return block.items.map((item) => `${item.title}: ${strip(item.text)}`);
      case "figure":
        return [`${block.value} — ${strip(block.label)}`];
      case "table":
        return block.rows.map(([label, value]) => `${label}: ${value}`);
      case "action":
        return [block.label];
      case "section":
        return [`## ${block.title}`, ...plainBlocks(block.blocks, clean)];
    }
  });
}
