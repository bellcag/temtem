# Project v37 — build prompt

Copy everything below the line into a new chat when you are ready to implement.

---

You are implementing **TeMPo v37**: a new isolated cut of the Projects module and the tenancy-journey doors that open it. Start from the current **v36** prototype. Do not rebuild Home. The change is who a project belongs to, what the journey calls it, and how a person finds it.

## Source

Work from the live v36 screens, not from an older works page and not from Figma.

- Home: `/home-v36`
- Tenancy journey: `/process-v36` (`src/pages/ProcessV31.tsx`)
- Projects: `/works-v36` (`src/pages/WorksV28.tsx`, v35 flow via `usesV35Flow`)
- Journey doors into Projects: `v31WorksDoor` in `src/pages/ProcessV31.tsx`. The three doors are `opening-works`, `lease-works`, and `exit-works`.
- Projects list: `V35ProjectsList` in `src/components/v35/ProjectsList.tsx`
- Who can see or start a project: `v35WorkVisible`, `v35CanStart` in `src/lib/process-v35.ts`
- Questionnaire: `V28_QUIZ_SECTIONS` in `src/lib/process-v28-quiz.ts`. The Project section already has **Project name** (`q-name`) and **What is this project for?** (`q-about`).
- Units and the signed-in tenant today: `UNITS` and `TENANT` in `src/lib/tenancy-data.ts`. Outlet stories: `src/lib/process-v26-outlets.ts`.

v36 today:

- Those three journey doors name the work differently: “renovation”, “further renovation”, or “reinstatement”.
- The signed-in tenant is Kopi & Co., and Projects is one unit at a time.
- A contractor sees only their own projects. A tenant sees every project on the selected unit.
- The unit is chosen in the shell, not in the questionnaire.

## Isolation

v37 is a side cut. Leave v36 and every earlier version working.

- New routes only: `/home-v37`, `/process-v37`, `/works-v37`.
- Home v37 and Process v37 are the current v36 pages, with Projects links pointed at `/works-v37`. Do not restyle Home.
- The new tenancy and project behaviour runs only on the v37 paths.
- Do not change what `/home-v36`, `/process-v36`, `/works-v36`, or earlier routes render. Shared files may grow a v37 branch. The v36 branch is the current code.
- Add `.cursor/rules/works-v37-isolated.mdc`: edit the v37 path only; do not change v16–v36 routes; do not publish over `/` or `/v16/`–`/v36/`. If asked to publish later, add a new `/v37/` folder only.
- In `src/App.tsx`, add the three routes. Do not change the live home or process routes.
- In the side nav, add a preview row **Home v37**. Keep the existing preview rows. On the v37 routes, Home, Process, and Works go to the v37 routes.
- Keep CAG / Runway tokens, Lato, and existing `src/components/dls/*` atoms. Follow `po-internal-guide.mdc`: never surface OneDrive, Newforma, SharePoint, Hard Disk, Customer Discovery Insights, Key Management System, or Procurement to tenant or contractor. OneCalendar stays.

## What changed about a tenancy

One unit can have more than one tenant when the tenancy periods overlap. That happens at the handover: the tenant who is leaving and the tenant who is joining are both on the unit for a while.

The work they do is different in life:

- The tenant who is leaving is usually doing a reinstatement.
- The tenant who is joining is usually doing a fit-out renovation.

Do not put that split on the interface. Every journey door that opens Projects says **renovation**. The person names the project and describes it. That name and description are how a contractor tells one project from another.

Guide cards that are not a door into Projects stay as they are. The reinstatement pack is still a guide card. Only the Projects entry points change.

## Journey doors

On v37, `opening-works`, `lease-works`, and `exit-works` use the same word.

- Contractor: **Apply for the renovation permit**. Start or open the project.
- Tenant: **Follow your renovation permit**.
- Officer: **Track the renovation permit**.

Do not write “further renovation” or “reinstatement” on these doors. Do not title a door Opening fit-out, Further works, or Exit works. The phase can still be Setup, Operate, or Exit. The door itself says renovation.

A door opens the Projects list for that unit. It does not create a project of a hidden type. Matching a door to one seeded project by title (`Further works`, `reinstatement`) stops on v37. If a project exists for this tenancy on this unit, the door can open that project. Otherwise it opens the list.

## Questionnaire

Scope questions stay. Confirming still decides the permits and documents. **Not sure** stays off, as on v36.

The Project section is how the system knows what this renovation is and where it sits. On v37 it asks, in this order, all required:

1. **Which unit is this renovation for?** The contractor picks the unit. Saving this answer attaches the project to that unit. Do not rely on the shell’s current unit alone.
2. **Which tenancy is this for?** Show this only when the chosen unit has two current tenancies. Options are the tenant and outlet on each tenancy (who is joining, who is leaving), not “Renovation” and “Reinstatement”. One project belongs to one tenancy.
3. **Project name.** Keep `q-name`. This is the name in the Projects table.
4. **What is this project for?** Keep `q-about`. This is the description a contractor reads to recognise the work. Placeholder should invite a plain description of the work, such as a fit-out for a new outlet or stripping out before leaving.

The table’s Project column shows that name. Do not replace it with Opening fit-out, Further works, or Exit works.

Tenant and officer still do not start or delete a project. They can read the answers, including the unit, the tenancy, the name, and the description.

## Who sees which projects

A project is tied to one unit and one tenancy on that unit.

- **Tenant** sees every project on the outlets they own, from every contractor, when the project belongs to their tenancy. They do not see a project on the same unit that belongs to the other tenancy.
- **Contractor** sees the projects they created, including projects on different units. They do not see another contractor’s projects.
- **Officer** sees the projects on the units in their scope, including both tenancies when a unit overlaps.

## Tenant outlets

On v37 the signed-in tenant is **Lagardère**, not Kopi & Co. Lagardère owns outlets. An outlet is the brand on a unit. Seed two:

| Outlet | Unit | Contractor on the seeded project |
|---|---|---|
| Tory Burch | T3-AS-114 | BuildRight Contractors Pte Ltd |
| Discover Singapore | T3-AS-208 | AeroMaintain Pte Ltd |

Different outlets may use the same contractor or different ones. The seed uses different contractors so the filter is visible. Add one more Tory Burch project that also uses BuildRight, so two projects can share a contractor.

T3-AS-114 is in overlap. Lagardère / Tory Burch is joining. An outgoing tenant on that same unit has their own project. Lagardère does not see it. Sign in as that outgoing tenant in the prototype (a second tenant story is enough) and that project is visible, while Tory Burch’s project is not.

The tenant can see both outlets they own. Projects is not locked to a single unit for them. The shell can still switch outlet, and the list below is filterable.

## Filters on the Projects table

Keep Ongoing, Past, and Archived.

Add filters on the table when the rows in view contain more than one value:

- **Outlet** (tenant and officer).
- **Unit**, when more than one unit is in view.
- **Contractor**, when more than one contractor is in view.

A contractor does not need an Outlet filter of someone else’s brands. They filter by unit when they have projects on more than one unit.

Filters narrow the current tab. They do not change who is allowed to see a project. Empty filter results say that nothing matches the filters.

## Home

Do not redesign Home. On Home v37, a project row uses the project name the contractor entered, and it still opens `/works-v37`. Do not label the row reinstatement or further renovation.

## Click through

Open every link below before calling the work done. Each one is a separate edit. A link that 404s, or a screen that still shows the v36 wording, is not done.

The preview server is `http://localhost:5173`. `?role=` already signs in on a fresh load. On v37 only, also read these on first load so the checks are links, not a hunt through the side nav:

- `tenant=lagardere` or `tenant=outgoing`
- `contractor=buildright` or `contractor=aeromaintain`

Do not add those two params to v36.

The v36 links are the screens to change. The v37 links are the same screens after the cut. Check the v37 column.

| Change | v36, current | v37, after the cut |
|---|---|---|
| Setup door says renovation, contractor | [process-v36 setup](http://localhost:5173/process-v36?role=contractor&phase=setup&chapter=opening-works) | [process-v37 setup](http://localhost:5173/process-v37?role=contractor&phase=setup&chapter=opening-works) |
| Setup door, tenant | [process-v36 setup, tenant](http://localhost:5173/process-v36?role=tenant&phase=setup&chapter=opening-works) | [process-v37 setup, tenant](http://localhost:5173/process-v37?role=tenant&tenant=lagardere&phase=setup&chapter=opening-works) |
| Setup door, officer | [process-v36 setup, officer](http://localhost:5173/process-v36?role=officer&phase=setup&chapter=opening-works) | [process-v37 setup, officer](http://localhost:5173/process-v37?role=officer&phase=setup&chapter=opening-works) |
| Operate door says renovation, not further renovation | [process-v36 operate](http://localhost:5173/process-v36?role=contractor&phase=operate&chapter=lease-works) | [process-v37 operate](http://localhost:5173/process-v37?role=contractor&phase=operate&chapter=lease-works) |
| Exit door says renovation, not reinstatement | [process-v36 exit](http://localhost:5173/process-v36?role=contractor&phase=exit&chapter=exit-works) | [process-v37 exit](http://localhost:5173/process-v37?role=contractor&phase=exit&chapter=exit-works) |
| Questionnaire asks for the unit, then the tenancy when the unit overlaps, then name and description | [works-v36, start a project](http://localhost:5173/works-v36?role=contractor) | [works-v37, start a project](http://localhost:5173/works-v37?role=contractor&contractor=buildright) |
| Lagardère sees Tory Burch and Discover Singapore, not the outgoing tenancy | [works-v36, tenant](http://localhost:5173/works-v36?role=tenant) | [works-v37, Lagardère](http://localhost:5173/works-v37?role=tenant&tenant=lagardere) |
| Outgoing tenant sees their own project, not Tory Burch | — | [works-v37, outgoing](http://localhost:5173/works-v37?role=tenant&tenant=outgoing) |
| BuildRight sees only BuildRight projects, across units | [works-v36, contractor](http://localhost:5173/works-v36?role=contractor) | [works-v37, BuildRight](http://localhost:5173/works-v37?role=contractor&contractor=buildright) |
| AeroMaintain sees only AeroMaintain projects | — | [works-v37, AeroMaintain](http://localhost:5173/works-v37?role=contractor&contractor=aeromaintain) |
| Officer sees both tenancies on an overlapping unit | [works-v36, officer](http://localhost:5173/works-v36?role=officer) | [works-v37, officer](http://localhost:5173/works-v37?role=officer) |
| Filters for outlet, unit, and contractor | [works-v36 table](http://localhost:5173/works-v36?role=tenant) | [works-v37 table](http://localhost:5173/works-v37?role=tenant&tenant=lagardere) |
| Home row uses the typed project name | [home-v36](http://localhost:5173/home-v36?role=tenant) | [home-v37](http://localhost:5173/home-v37?role=tenant&tenant=lagardere) |

Code these doors and the list touch:

- Journey door copy: `v31WorksDoor` in `src/pages/ProcessV31.tsx`
- Door cards: `opening-works`, `lease-works`, `exit-works` in `src/lib/process-v26-guide.ts`
- Questionnaire: Project section in `src/lib/process-v28-quiz.ts`
- Projects table: `src/components/v35/ProjectsList.tsx`
- Who can see a project: `src/lib/process-v35.ts`

## Done when

- `/home-v37`, `/process-v37`, and `/works-v37` exist. v36 and earlier routes behave as they do now.
- Every v37 link in **Click through** was opened and shows the change named in that row.
- Setup, Operate, and Exit doors into Projects all say renovation. None say reinstatement or further renovation.
- A contractor must pick the unit in the questionnaire before the project is tied to a unit. On an overlapping unit they also pick the tenancy.
- The Projects table shows the typed project name.
- As Lagardère, both Tory Burch and Discover Singapore projects are listed, and the outgoing tenant’s project on T3-AS-114 is not.
- As the outgoing tenant, their own project is listed and Tory Burch’s is not.
- As BuildRight, only BuildRight’s projects are listed. As AeroMaintain, only AeroMaintain’s.
- Outlet, unit, and contractor filters appear when the visible rows need them, and they only narrow that list.
