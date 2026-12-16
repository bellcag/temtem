/** Tenancy Journey Steps from Latest Blueprint (1).xlsx, sheet Tenancy Journey Steps. Project officer and contractor description columns are marked ignore for now, so every role reads the tenant description. */
export type V52System = { label: string; href?: string };
export type V52Step = {
  no: number;
  phase: "SetUp" | "Build" | "Operate" | "Exit";
  stage: string;
  step: string;
  type: "Mandatory" | "Conditional";
  area: string;
  unitType: string;
  workScope: string;
  terminal: string;
  unitFeature: string;
  audience: string;
  areaWhy: string;
  unitTypeWhy: string;
  workScopeWhy: string;
  terminalWhy: string;
  unitFeatureWhy: string;
  audienceWhy: string;
  description: string[];
  people: string[];
  systems: V52System[];
  documents: string[];
  action: string;
  bannerHint: string;
  bannerCta: string;
  slaShow: string;
  sla: string;
};

export const V52_STEPS: V52Step[] = [
  {
    "no": 1,
    "phase": "SetUp",
    "stage": "Tenancy Platform Onboarding",
    "step": "OneCalendar (Permit Application System) Account Creation",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Your Project Officer creates your tenant, brand and outlet records in OneCalendar — CAG's permit platform.",
      "Your contractor then creates their own OneCalendar account, applies for terminal access (approved by your Project Officer), and applies for unit access, which you (tenant) approves in OneCalendar.",
      "No renovation paperwork can move until these accounts and accesses exist.",
      "Renovation guidelines, latest forms and templates can also be found on OneCalendar."
    ],
    "people": [
      "Tenant",
      "Project Officer",
      "Contractor"
    ],
    "systems": [
      {
        "label": "OneCalendar",
        "href": "https://one-calendar.changiairport.com/OneCalendar/Login"
      }
    ],
    "documents": [
      "CAG OneCalendar User Guide — Contractor",
      "Letter of Indemnity (LOI) Template",
      "Method Statement Template",
      "Risk Assessment Form"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 2,
    "phase": "SetUp",
    "stage": "Tenancy Platform Onboarding",
    "step": "Access Control & Scheduling System (ACS) Account Creation",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Your Project Officer creates your Access Control System account.",
      "You use it to verify and grant your suppliers and contractors access.",
      "Your suppliers and contractor need their own account to book basement entry slots. (This can only be done after you have verified their application)"
    ],
    "people": [
      "Tenant",
      "Project Officer",
      "Contractor"
    ],
    "systems": [
      {
        "label": "Access Control & Scheduling System (ACS)",
        "href": "https://www.cag-acs.com/cus-acs/performlogin"
      }
    ],
    "documents": [
      "Access Control & Scheduling System (ACS) Guide"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 3,
    "phase": "SetUp",
    "stage": "Tenancy Platform Onboarding",
    "step": "Quality Service Management (QSM) Onboarding",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "Only units fronting the terminal's public or transit areas have front-of-house staff serving travelling passengers, so QSM training applies to them.",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "CAG has a Commercial Quality Service Management (QSM) training and incentive scheme which aims to train, reward and motivate all frontline workers to provide excellent service to our customers and passengers.",
      "Your project officer will be sending you a QSM onboarding guide via email, please read through the email.",
      "The email will guide you on the process for QSM onboarding."
    ],
    "people": [
      "Tenant",
      "Project Officer"
    ],
    "systems": [
      {
        "label": "ONE Changi App (QSM training): mobile app"
      },
      {
        "label": "OneChangi Admin Portal",
        "href": "https://oca-cms.changiairport.com/login"
      }
    ],
    "documents": [
      "Template Email on Quality Service Management (QSM) Training"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 4,
    "phase": "SetUp",
    "stage": "Tenancy Platform Onboarding",
    "step": "Salesforce account creation",
    "type": "Conditional",
    "area": "Airside",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Your Project Officer requests your Salesforce account, for feedback and staff declaration."
    ],
    "people": [
      "Tenant",
      "Project Officer"
    ],
    "systems": [],
    "documents": [],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 5,
    "phase": "SetUp",
    "stage": "Tenancy Platform Onboarding",
    "step": "Set Up WebEpic Account",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "Only Retail and F&B tenants bill through CAG's electrical/sales system, so only they need a WebEpic account.",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Your Project Officer will remind you to submit the WebEpic account creation form via the Enterprise Portal; you then apply for the account directly on WebEpic."
    ],
    "people": [
      "Tenant",
      "Project Officer"
    ],
    "systems": [
      {
        "label": "WebEpic",
        "href": "https://ccnwebepic.ccnexchange.com/epic/cagshome.htm"
      }
    ],
    "documents": [
      "Template Email on Electrical / WebEpic account creation form"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 6,
    "phase": "SetUp",
    "stage": "Tenancy Platform Onboarding",
    "step": "Point of Sales (POS) Setup",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "Only Retail and F&B units transact with customers, so only they need a POS system installed before Operate.",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Your Project Officer links you with CAG's POS vendor to install the Point of Sales (POS) system via email.",
      "Tenant to follow through with POS onboarding process to ensure POS setup is completed for commencement of operations."
    ],
    "people": [
      "Tenant",
      "Project Officer",
      "POS vendor"
    ],
    "systems": [],
    "documents": [
      "Template Email on Point of Sale (POS) Onboarding (Retail / F&B)"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 7,
    "phase": "SetUp",
    "stage": "Tenancy Platform Onboarding",
    "step": "Airport Pass In Changi Airport (APIC) Account Setup",
    "type": "Conditional",
    "area": "Airside",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "Officer only",
    "areaWhy": "Only outlets within Transit area will require APIC account",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Your Project Officer will reach out for infomation to create Airport Pass In Changi Airport (APIC) account.",
      "This account is required to create airport passes for your team, which includes contractors, delivery team, etc."
    ],
    "people": [
      "Tenant",
      "Project Officer"
    ],
    "systems": [
      {
        "label": "APIC",
        "href": "https://apic.changiairport.com/"
      }
    ],
    "documents": [],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 8,
    "phase": "SetUp",
    "stage": "Tenancy Platform Onboarding",
    "step": "LMS account creation",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Lease Management (LMS) account is created for you.",
      "LMS to be used for sales declaration."
    ],
    "people": [
      "Tenant",
      "Project Officer"
    ],
    "systems": [],
    "documents": [],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 9,
    "phase": "SetUp",
    "stage": "Tenancy Platform Onboarding",
    "step": "TOPAZ account (Service Report Submission)",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "Officer only",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "Internal CAG action — the Project Officer creates the TOPAZ account, so the step is hidden from the tenant.",
    "description": [
      "Project Officer to create new units onto TOPAZ (Tenant Operations A to Z).",
      "After unit creation, inform IFM incharge who will indicate the service reports required."
    ],
    "people": [
      "Project Officer",
      "IFM"
    ],
    "systems": [],
    "documents": [],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 10,
    "phase": "SetUp",
    "stage": "Kick off Meeting",
    "step": "Kick off Meeting",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "The kick off meeting is conducted to introduce parties involved in the project. Tenant and contractor are to attend. CAG's commercial officer, IFM (Integrated Facilities Management) and AES (Airport Emergency Services) will be present.",
      "During the meeting:",
      "Tenant to present renovation intentions and preliminary store design (bring perspectives and renders)",
      "IFM go through the unit provision list, renovation and work-permit requirements",
      "AES reviews fire-safety requirements for your premise type",
      "Take site measurements for your renovation planning."
    ],
    "people": [
      "Tenant",
      "Project Officer",
      "Contractor",
      "AES",
      "IFM"
    ],
    "systems": [],
    "documents": [
      "Renovation Requirements",
      "Provision List",
      "M&E Drawings",
      "Base Build Drawings"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 11,
    "phase": "SetUp",
    "stage": "Post-Kick off",
    "step": "Kick off Documents Shared",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Your Project Officer assembles your kick off package:",
      "the base building drawing (layout) and the provisions list",
      "the Renovation Requirements",
      "Joint Site Inspection requirements",
      "the list of submissions required (e.g.  – Letter of No Objection (LONO), Heat Load Calculations etc.)",
      "the Tenant-Contractor Kit",
      "Read the Renovation Requirements before drafting your renovation plans and drawings"
    ],
    "people": [
      "Tenant",
      "Project Officer"
    ],
    "systems": [
      {
        "label": "OneCalendar",
        "href": "https://one-calendar.changiairport.com/OneCalendar/Login"
      }
    ],
    "documents": [
      "Renovation Requirements",
      "Tenancy Design Guidelines",
      "Provision List",
      "Base Build Drawings",
      "M&E Drawings",
      "Tenant Contractor Kit",
      "CAG OneCalendar User Guide",
      "Joint Site Inspection (JSI) Form",
      "Letter of No Objection",
      "Fire Safety Certificate",
      "Singapore Food Agency Licence",
      "T1–T4 Basement Direction Guide"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 12,
    "phase": "SetUp",
    "stage": "Kickoff Meeting",
    "step": "Systems Drawings Review - What should we name this step",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Your Project Officer to provide the applicable drawing and plans:",
      "As-built base layout",
      "Sprinkler",
      "Mechnical (ACMV)",
      "Public Annoucement System (PA)",
      "Plumbing & Sanitary (P&S)",
      "Electrical Provision"
    ],
    "people": [
      "Tenant",
      "Project Officer"
    ],
    "systems": [],
    "documents": [
      "Electrical Drawings",
      "Mechanical Drawings",
      "Fire Safety Requirements"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 13,
    "phase": "SetUp",
    "stage": "Design Review",
    "step": "Submission of Outlet Design for Review",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "Officer only",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "Routing of the design concept to Design Management is handled by the Project Officer, not the tenant.",
    "description": [
      "Revised design concept to be shared with Project Officer via Email - to include perspective, design render, layout plan, materials used, etc.",
      "Design review process takes about 2 weeks.",
      "Deisgn approval to be given by CAG before tenant may proceed with Permit to Work application"
    ],
    "people": [
      "Project Officer",
      "Design Management Team"
    ],
    "systems": [
      {
        "label": "OneCalendar",
        "href": "https://one-calendar.changiairport.com/OneCalendar/Login"
      }
    ],
    "documents": [
      "Perspectives Drawings",
      "Coloured Design perspectives (Unique features)",
      "2D/3D renderings"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 14,
    "phase": "SetUp",
    "stage": "Design Review",
    "step": "Submission of Outlet Design for Review",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Hoarding design to be submmited to CAG Project Officer for review and approval.",
      "Tenant should only print hoarding design after CAG's approval.",
      "If installed hoarding sticker is not based on what CAG approved, tenant is to rectify immediately."
    ],
    "people": [],
    "systems": [],
    "documents": [],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 15,
    "phase": "SetUp",
    "stage": "Permit Application",
    "step": "Joint Site Inspection (JSI)",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "Renovation during Set Up opens the permit journey, permit advisory and project selection is required.",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "As part of Permit to Work (PTW) application, a Joint Site Inspection (JSI) is required.",
      "JSI is conducted to understand which fire protection services are required to be isolated for your renovation works.",
      "JSI slots are to be booked in advance via weblink.",
      "Please bring along terminal floor plan and JSI form."
    ],
    "people": [
      "Tenant",
      "Project Officer",
      "Contractor"
    ],
    "systems": [
      {
        "label": "JSI form"
      }
    ],
    "documents": [],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": "4 weeks before works commence"
  },
  {
    "no": 16,
    "phase": "SetUp",
    "stage": "Permit Application",
    "step": "Permit to Work (PTW) Application and Project Screener",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "Renovation during Set Up opens the permit journey, permit advisory and project selection is required.",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "This is to be applied 1 month before work commencement.",
      "Your contractor can utilise the permit application screener to create a project in this portal to determine the required permits, supporting documents and checks for this project",
      "The tenant and Project Officer can view and review the information, while the contractor updates it and makes any corrections."
    ],
    "people": [
      "Tenant",
      "Project Officer",
      "Contractor"
    ],
    "systems": [
      {
        "label": "OneCalendar",
        "href": "https://one-calendar.changiairport.com/OneCalendar/Login"
      }
    ],
    "documents": [
      "CAG OneCalendar User Guide — Contractor",
      "Letter of Indemnity (LOI) Template",
      "Method Statement Template",
      "Risk Assessment Form"
    ],
    "action": "Start your permit screening application",
    "bannerHint": "The contractor creates the project and answers the Scope of Works Questionnaire. We then show the required permits, supporting documents and checks required for PTW submission on OneCalendar. You can upload your renovation files here to check your files before you ddo the submission on OneCalendar.",
    "bannerCta": "",
    "slaShow": "",
    "sla": "4 weeks before works commence"
  },
  {
    "no": 17,
    "phase": "SetUp",
    "stage": "Permit Application",
    "step": "Submit Work Application onto One Calendar",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "Renovation during Set Up requires a fPermit To Work covering Set Up new renovation works.",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Contractor to proceed with OneCalendar submission with the files which had passed the screener."
    ],
    "people": [
      "Tenant",
      "Project Officer",
      "Contractor",
      "Qualified Person"
    ],
    "systems": [
      {
        "label": "OneCalendar",
        "href": "https://one-calendar.changiairport.com/OneCalendar/Login"
      }
    ],
    "documents": [
      "Permit to Work",
      "Letter of Indemnity (LOI) Template",
      "Method Statement Template",
      "Risk Assessment Form",
      "Renovation Requirements"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": "4 weeks before works commence"
  },
  {
    "no": 18,
    "phase": "SetUp",
    "stage": "Permit Application",
    "step": "Multi-Party Review by Changi Airport Group Stakeholders",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "After submission, your Project Officer endorses the pack for relevance, completeness and accuracy, then it routes through the reviewers in OneCalendar",
      "If any reviewer rejects or requests changes, your contractor has to make revisions and resubmits in OneCalendar.",
      "Once PTW is approved by all parties, OneCalendar issues the Permit To Work to your contractor."
    ],
    "people": [
      "Project Officer",
      "Contractor",
      "IFM",
      "AES",
      "BMC"
    ],
    "systems": [
      {
        "label": "OneCalendar",
        "href": "https://one-calendar.changiairport.com/OneCalendar/Login"
      }
    ],
    "documents": [
      "CAG OneCalendar User Guide — CAG Approver",
      "Permit to Work"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 19,
    "phase": "SetUp",
    "stage": "Permit Application",
    "step": "Requests / Permissions Outside OneCalendar",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Some permissions are still settled by email, outside OneCalendar — for example:",
      "kerbside use (Airport Operations)",
      "landside roadway permits",
      "road-closure traffic management plans (required for any works that close roads, including anything affecting fire-engine access)",
      "structural requests such as load-bearing walls, beams or super-heavy items (CAG civil/structural team)"
    ],
    "people": [
      "Tenant",
      "Project Officer",
      "Contractor",
      "IFM",
      "Airport Operations"
    ],
    "systems": [],
    "documents": [],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 20,
    "phase": "Build",
    "stage": "Handover",
    "step": "Handover of Site/Unit",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Your Project Officer schedules the handover meeting based on your tenancy start date.",
      "During the handover meeting, stakeholders will share the list of items being handed over and condition of site.",
      "Note any existing defects on the form before signing; it is your baseline for reinstatement at exit.",
      "You may take this time to conduct any site measurements if required, do let your Project Officer know prior to the meeting.",
      "Tenant is to ensure all necessary airport passes have been applied and approved prior to meeting (if required)."
    ],
    "people": [
      "Tenant",
      "Project Officer",
      "IFM"
    ],
    "systems": [],
    "documents": [
      "Handover Form",
      "Physical Handover Form",
      "Digital Handover Form",
      "Handover Report + Photos"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 21,
    "phase": "Build",
    "stage": "Renovation",
    "step": "IFM Pre-Renovation Briefing",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Before commencement of renovation works, a pre-renovation briefing is required together with your contractor, walking through the Renovation Requirements and confirming readiness to start works."
    ],
    "people": [
      "Contractor",
      "IFM"
    ],
    "systems": [],
    "documents": [
      "Renovation Requirements"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 22,
    "phase": "Build",
    "stage": "Renovation",
    "step": "Hoarding Installation",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "To enter transit, workers should have valid airport pass with \"D\" access.",
      "Hoarding and sticker installation works are to be done within 0100-0500hrs only.",
      "Please note during delivery of materials, CAG carpet and floor must be protected (10mm plywood on 4mm underlay with grey felt carpet; 16mm plywood over recon marble in T4) must be laid before works begin."
    ],
    "people": [
      "Tenant",
      "Contractor",
      "Qualified Person"
    ],
    "systems": [],
    "documents": [
      "Hoarding Plan",
      "Hoarding Graphics Design",
      "Hoarding Plan Template",
      "Renovation Requirements"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 23,
    "phase": "Build",
    "stage": "Renovation",
    "step": "Renovation Works & Site Monitoring",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Your contractor executes the renovation under the approved Permit To Work (PTW), work schedule and method statement.",
      "Your Project Officer and IFM conduct site checks and can issue a Stop Work Order for any non-compliance.",
      "Key site rules from the Renovation Requirements:",
      "noisy/dusty works (hacking, drilling, demolition) only between 0100–0500 hrs with 3 days' advance notice to CAG",
      "large equipment moves only 0100–0500 hrs unless otherwise approved",
      "debris removed from the airport daily",
      "no flammable liquids stored on site",
      "fire protection systems and escape routes never blocked",
      "Violations carry administrative charges of S$1,000–1,500, stop-work orders and demerit points that can blacklist the contractor."
    ],
    "people": [
      "Tenant",
      "Project Officer",
      "Contractor",
      "IFM"
    ],
    "systems": [],
    "documents": [
      "Renovation Requirements",
      "Method Statement Template",
      "Permit to Work"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 24,
    "phase": "Build",
    "stage": "Renovation",
    "step": "Fire Safety Tests",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "For Sprinkler Flow Test and/or Kitchen Fire Surpression System testing please notify your Project Officer 2 weeks in advance. Project Officer will coordinate with stakeholders to witness the testing.",
      "AES verifies the sprinkler and power tests together with the Building Maintenance Centre (BMC).",
      "The Public Announcement test is part of this step, not its own step.",
      "Fire alarm interlock is only done by the BMC; raise it early to avoid any delays.",
      "Gas detection interlocking with IBMS is required"
    ],
    "people": [
      "Project Officer",
      "AES",
      "BMC",
      "IFM"
    ],
    "systems": [],
    "documents": [],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 25,
    "phase": "Build",
    "stage": "Renovation",
    "step": "Pre-Opening Inspection (POI)",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Please inform your project officer at least 5 days before your completion date or scheduled opening.",
      "Your Project Officer schedules the Pre-Opening Inspection with stakeholders.",
      "Contractor to brings all plans in A3 format.",
      "IFM checks requirement compliance and AES checks fire safety compliance on site.",
      "For outlet to commence operations, POI must be successful and tenant must produce a valid Fire Safety Certificate (FSC) from SCDF. Outlet will not be allowed to commence operations without valid FSC."
    ],
    "people": [
      "Tenant",
      "Project Officer",
      "Contractor",
      "IFM",
      "AES"
    ],
    "systems": [],
    "documents": [
      "Pre-Opening Inspection Form",
      "Architectural plans",
      "Electrical Drawings",
      "Mechanical Drawings",
      "Fire Safety Certificate"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 26,
    "phase": "Operate",
    "stage": "Operations",
    "step": "Project Closure on OneCalendar",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "step 28 and step 32, where should this be?",
    "description": [
      "After the store opens, log in to OneCalendar and submit the following:",
      "as-built drawings",
      "the Certificate of Fitness (COF)",
      "the FSSD Notice of Approval and Fire Safety Certificate (NOA/FSC)",
      "The COF is endorsed by your EMA Licensed Electrical Worker and renewed annually.",
      "Please submit within 7 days of ops commencement."
    ],
    "people": [
      "Contractor",
      "Qualified Person"
    ],
    "systems": [
      {
        "label": "OneCalendar",
        "href": "https://one-calendar.changiairport.com/OneCalendar/Login"
      }
    ],
    "documents": [
      "As-Built Drawings",
      "AutoCAD File",
      "Building Information Modelling",
      "Electrical Drawings",
      "Mechanical Drawings"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 27,
    "phase": "Operate",
    "stage": "Operations",
    "step": "Opening Announcement & Directory Update",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "Officer only",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "The opening announcement on changiairport.com is published by the Project Officer, not the tenant.\nLL: I don't think we need to tell tenant that we publish their store opening?",
    "description": [
      "Project Officer to send out store opening email and upload on WorkVivo."
    ],
    "people": [
      "Project Officer"
    ],
    "systems": [],
    "documents": [
      "Tenant Directory Taxonomy",
      "Template Email on Store Opening"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 28,
    "phase": "Operate",
    "stage": "Operations",
    "step": "Permit to Work (PTW) Application and Project Screener (If required)",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "Renovation during operations re-opens the permit journey, so permit advisory and project selection are required again.",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "For any renovation, refurbishment or additional & alteration works while your store is trading.",
      "Start this step at least 4 weeks before works commence.",
      "The Project Officer advises which permits the planned works need.",
      "The contractor creates the project in this portal and completes the Scope of Works Questionnaire and permit screening, which identify the required permits, supporting documents and checks.",
      "The tenant and Project Officer can view and review the information, while the contractor updates it and makes any corrections."
    ],
    "people": [
      "Tenant",
      "Project Officer",
      "Contractor"
    ],
    "systems": [],
    "documents": [
      "CAG OneCalendar User Guide — Contractor",
      "Letter of Indemnity (LOI) Template",
      "Method Statement Template",
      "Risk Assessment Form"
    ],
    "action": "Start your permit application",
    "bannerHint": "The contractor creates the project in OneCalendar and answers the Scope of Works Questionnaire. We then show the permits, supporting documents and checks required, and check your files before you submit.",
    "bannerCta": "",
    "slaShow": "",
    "sla": "4 weeks before renovation works commence"
  },
  {
    "no": 29,
    "phase": "Operate",
    "stage": "Operations",
    "step": "Submit Work Application onto One Calendar",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "Renovation during operations requires a fresh combined Permit To Work covering the new works.",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Contractor to proceed with OneCalendar submission with the files which had passed the screener."
    ],
    "people": [
      "Tenant",
      "Project Officer",
      "Contractor",
      "Qualified Person"
    ],
    "systems": [
      {
        "label": "OneCalendar",
        "href": "https://one-calendar.changiairport.com/OneCalendar/Login"
      }
    ],
    "documents": [
      "Permit to Work",
      "Letter of Indemnity (LOI) Template",
      "Method Statement Template",
      "Risk Assessment Form",
      "Renovation Requirements"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": "4 weeks before renovation works commence"
  },
  {
    "no": 30,
    "phase": "Operate",
    "stage": "After store opening",
    "step": "Opening Document Submission",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "step 28 and step 32, where should this be?",
    "description": [
      "After the store opens, log in to OneCalendar and submit the following:",
      "as-built drawings",
      "the Certificate of Fitness (COF)",
      "the FSSD Notice of Approval and Fire Safety Certificate (NOA/FSC)",
      "The COF is endorsed by your EMA Licensed Electrical Worker and renewed annually.",
      "Please submit within 7 days of ops commencement."
    ],
    "people": [
      "Tenant",
      "Licensed Electrical Worker"
    ],
    "systems": [
      {
        "label": "OneCalendar",
        "href": "https://one-calendar.changiairport.com/OneCalendar/Login"
      }
    ],
    "documents": [
      "As-Built Drawings",
      "Certificate of Fitness",
      "Fire Safety Certificate",
      "Application for new Certificate of Fitness (New Tenant)"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 31,
    "phase": "Operate",
    "stage": "Operations",
    "step": "Conducting regular services and report submission",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Tenant is to conduct regular servicing and keep copy of service report.",
      "Check in with your Project Officer on what sort of servicing works are required for your unit."
    ],
    "people": [
      "Tenant",
      "IFM",
      "Project Officer"
    ],
    "systems": [
      {
        "label": "TOPAZ (Tenant Operations Portal A-Z): request access via servicereports@changiairport.com"
      }
    ],
    "documents": [
      "Kitchen Waste Pipe Report",
      "AHU Servicing Report",
      "Grease Trap / Portable Grease Trap Servicing Report",
      "Floor Trap Report",
      "Kitchen Fire Suppression System Report",
      "Certificate of Fitness",
      "Fire Alarm System Report",
      "Kitchen Exhaust / Duct Cleaning",
      "Renovation Requirements"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 32,
    "phase": "Operate",
    "stage": "Operations",
    "step": "Annual Fire Safety Declaration & Training",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Each year, tenant is to complete Annual Fire Safety Declaration & Training. This includes AES fire safety training video, quiz and declaration on the Tenant Fire Safety Declaration Portal.",
      "Failure to submit leads to a chargeable AES inspection of the unit."
    ],
    "people": [
      "Tenant",
      "AES"
    ],
    "systems": [
      {
        "label": "Tenant Fire Safety Declaration Portal: share.articulate.com/t9SX8xnMAjCSZTN3QdMh0"
      }
    ],
    "documents": [
      "Fire Safety Declaration"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 33,
    "phase": "Operate",
    "stage": "Operations",
    "step": "Declaration (Sales and Staff)",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Tenant is required to declare monthly sales through the Lease Management System.",
      "Tenant is required to declare manpower and staffing on Salesforce",
      "Changi Rewards declaration"
    ],
    "people": [
      "Tenant"
    ],
    "systems": [
      {
        "label": "Lease Management System (LMS)",
        "href": "https://tenantleaseportal.changiairport.com/CAG-TenantPortal/applogin.aspx"
      },
      {
        "label": "Changi Rewards Tenant Portal",
        "href": "https://admin.changirewards.com/#/login"
      },
      {
        "label": "Salesforce",
        "href": "https://changiairport.my.salesforce.com/?ec=302&startURL=%2Fhome%2Fhome.jsp"
      }
    ],
    "documents": [
      "Financial Reports"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 34,
    "phase": "Operate",
    "stage": "Operations",
    "step": "Annual Electrical Installation Licensing Renewal",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Tenant to conduct renewal of electrical installation license before it expires.",
      "Please ensure renewal is conducted by Licensed Electrical Worker (LEW).",
      "CAG's COF form to be used and endorsed by LEW."
    ],
    "people": [
      "Tenant",
      "Licensed Electrical Worker"
    ],
    "systems": [],
    "documents": [
      "Certificate of Fitness",
      "Application for renewal of Certificate of Fitness (Returning Tenant)",
      "Annual Electrical License"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 35,
    "phase": "Exit",
    "stage": "Reinstatement",
    "step": "Reinstatement Requirements & Plan Alignment",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Reach out to your Project Officer for the reinstatement meeting.",
      "IFM attends and explains the reinstatement requirements — what the unit must be returned to, per the base-build drawings and provision list.",
      "Takeovers of items (for example hoarding) are formalised with a signed Letter of Undertaking.",
      "You must reinstate the premises to their original handover state."
    ],
    "people": [
      "Tenant",
      "Project Officer",
      "IFM"
    ],
    "systems": [],
    "documents": [
      "Reinstatement Requirements",
      "Provision List",
      "M&E Base-built Drawings",
      "Letter of Undertaking (LOU) Template"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 36,
    "phase": "Exit",
    "stage": "Reinstatement",
    "step": "Permit to Work (PTW) Application and Project Screener (Reinstatement)",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Start this step at least 4 weeks before works commence.",
      "The Project Officer advises which permits the planned works need.",
      "The contractor creates the project in this portal and completes the Scope of Works Questionnaire and permit screening, which identify the required permits, supporting documents and checks.",
      "The tenant and Project Officer can view and review the information, while the contractor updates it and makes any corrections.\""
    ],
    "people": [
      "Tenant",
      "Project Officer",
      "Contractor"
    ],
    "systems": [],
    "documents": [
      "CAG OneCalendar User Guide — Contractor",
      "Letter of Indemnity (LOI) Template",
      "Method Statement Template",
      "Risk Assessment Form"
    ],
    "action": "Start your reinstatement permit application",
    "bannerHint": "The contractor creates the project in OneCalendar and answers the Scope of Works Questionnaire for the reinstatement scope. We then show the permits, supporting documents and checks required, and check your files before you submit.",
    "bannerCta": "",
    "slaShow": "",
    "sla": "4 weeks before reinstatement works commence"
  },
  {
    "no": 37,
    "phase": "Exit",
    "stage": "Reinstatement",
    "step": "Submit Work Application onto One Calendar",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Contractor to proceed with OneCalendar submission with the files which had passed the screener."
    ],
    "people": [
      "Contractor"
    ],
    "systems": [
      {
        "label": "OneCalendar",
        "href": "https://one-calendar.changiairport.com/OneCalendar/Login"
      }
    ],
    "documents": [
      "Permit to Work",
      "Letter of Indemnity (LOI) Template",
      "Method Statement Template",
      "Risk Assessment Form",
      "Renovation Requirements"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 38,
    "phase": "Exit",
    "stage": "Reinstatement",
    "step": "Multi-Party Review by Changi Airport Group Stakeholders",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "After submission, your Project Officer endorses the pack for relevance, completeness and accuracy, then it routes through the reviewers in OneCalendar",
      "If any stakeholders refile or requests changes, your contractor will receive an email notifcation to resubmits in OneCalendar.",
      "Once PTW is approved, OneCalendar issues the Permit To Work to your contractor."
    ],
    "people": [
      "Contractor",
      "IFM",
      "AES"
    ],
    "systems": [],
    "documents": [
      "Permit to Work",
      "Method Statement Template"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 39,
    "phase": "Exit",
    "stage": "Reinstatement",
    "step": "Point of Sales Removal",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "Only Retail and F&B units have a POS system installed, so only they need it removed at exit.",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Inform the POS vendor and your CAG officer of the POS removal date and time.",
      "Your Project Officer is looped into the removal notice."
    ],
    "people": [
      "Tenant",
      "Project Officer",
      "POS vendor"
    ],
    "systems": [],
    "documents": [
      "POS Removal Request"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 40,
    "phase": "Exit",
    "stage": "Reinstatement",
    "step": "Reinstatement Works",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Your contractor carries out the reinstatement works under the approved reinstatement Permit To Work and the reinstatement requirements.",
      "Your Project Officer monitors progress and can issue a Stop Work Order for non-compliance — the same site rules (working hours, debris removal, fire safety) apply as during renovation."
    ],
    "people": [
      "Project Officer",
      "Contractor"
    ],
    "systems": [],
    "documents": [
      "Renovation Requirements",
      "Permit to Work"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 41,
    "phase": "Exit",
    "stage": "Reinstatement",
    "step": "Pre-Takeover Inspection",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Your Project Officer schedules the pre-takeover inspection.",
      "IFM inspects the reinstated premises with you, and you rectify any reinstatement defects found."
    ],
    "people": [
      "Tenant",
      "Project Officer",
      "IFM"
    ],
    "systems": [],
    "documents": [
      "Handover Checklist",
      "Reinstatement Requirements"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  },
  {
    "no": 42,
    "phase": "Exit",
    "stage": "Reinstatement",
    "step": "Takeover Meeting",
    "type": "Mandatory",
    "area": "",
    "unitType": "",
    "workScope": "",
    "terminal": "",
    "unitFeature": "",
    "audience": "",
    "areaWhy": "",
    "unitTypeWhy": "",
    "workScopeWhy": "",
    "terminalWhy": "",
    "unitFeatureWhy": "",
    "audienceWhy": "",
    "description": [
      "Tenant to ensure all keys handed over during initial phase are returned to CAG.",
      "Once IFM verifies the rectifications, IFM signs the takeover form with you."
    ],
    "people": [
      "Tenant",
      "Project Officer",
      "IFM"
    ],
    "systems": [],
    "documents": [
      "Handover Form",
      "Handover Checklist",
      "Handover Report + Photos"
    ],
    "action": "",
    "bannerHint": "",
    "bannerCta": "",
    "slaShow": "",
    "sla": ""
  }
];
