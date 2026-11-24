import type { Role } from "@/lib/app-state";

export type PortalContact = { id: string; name: string; role: string; email: string };

const OFFICER_CONTACTS: PortalContact[] = [
  { id: "line-manager", name: "Marcus Tan", role: "Line Manager · COM T3", email: "marcus.tan@changiairport.com" },
  { id: "process-lead", name: "Priya Nair", role: "Process Lead", email: "priya.nair@changiairport.com" },
];

const TENANT_CONTACTS: PortalContact[] = [
  { id: "project-officer", name: "Lim Wei Ming", role: "Project Officer · COM T3", email: "weiming.lim@changiairport.com" },
  { id: "backup-project-officer", name: "Aisha Rahman", role: "Backup Project Officer", email: "aisha.rahman@changiairport.com" },
];

/** People on the Contacts page for this role. */
export function portalContacts(role: Role): PortalContact[] {
  return role === "officer" ? OFFICER_CONTACTS : TENANT_CONTACTS;
}

/** The Project Officer a tenant or contractor reaches out to. */
export const PROJECT_OFFICER = TENANT_CONTACTS[0];
