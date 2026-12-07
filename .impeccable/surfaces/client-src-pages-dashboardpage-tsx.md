---
version: 1
slug: "client-src-pages-dashboardpage-tsx"
primary_target: "client/src/pages/DashboardPage.tsx"
related_targets: ["client/src/pages/DocumentDetailPage.tsx","client/src/pages/HomePage.tsx"]
---

# Surface brief: Recapify app (dashboard first)

**Scope:** the whole app moves into one world. The dashboard library (Operate) is the first surface, then the document page (Read), then home, auth and profile in the same world.

**Audience and job:**
- **Who:** a general, mixed audience at a desk or on a phone.
- **Task:** find a document and read its summary; listening to the audio recap is the second step.

**Constraints:**
- Theme follows the system (light/dark), with a manual toggle.
- One self-hosted family: Cabin (a humanist sans in the Johnston/Gill lineage).
- Use "audio recap" throughout.
- Standard web controls only.
- Keep all harden, distill and onboard behaviour.

**Memorable moment:** when a summary finishes, its cover's striped band fills in solid.

**Unresolved:** none blocking.

## Direction contract

THESIS: Every document is a pocket edition. Its printed cover bands say whether it's ready to read (orange) and whether it can be heard (green). It refuses the grey card-grid SaaS library with status pills.

OWN-WORLD:
- **Palette:** flat publisher orange (#E8641E) with ink text, deep green (#1E6E58) for audio, cool white cover stock and near-black ink. Dark mode uses ink-black stock with the same bands.
- **Shape:** a near-square 2px radius; 1px ink rules and 2px ink section rules.
- **Type:** Cabin carries every level.
- **Covers:** miniature tri-band covers stand in for file icons.
- **Status by band form:** solid when ready, striped while summarizing, struck through when failed, outlined while waiting.

STORY: The visitor sees their collection as a numbered run of editions. Without opening anything, they can tell which ones are ready to read, which can be heard, and which need a retry. They add a new document, or open one to read its summary and press play.

FIRST VIEWPORT:
- **Header:** a full-width orange series band (64px) with logo, nav and avatar in ink.
- **Title strip:** white, with "Your library" at 44px and the counts on the right.
- **Below, at 1440 wide:**
  - The 380px upload column on the left: an ink-framed dropzone with a blank cover and the "Choose a file" primary action.
  - The edition list on the right, under a 2px ink rule: number, cover, title, edition line, two-line excerpt.
- **Phone:** upload stacks above the list.

FORM: Pocket Edition, mid-century colour-banded paperback series, position 3 on the ordered list, seed:67274521e59a003d.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
