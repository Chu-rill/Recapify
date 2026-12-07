---
name: Recapify
description: Documents become pocket editions you can read, then hear.
world: "seed:67274521e59a003d"
colors:
  edition-orange: "hsl(21 82% 51%)"
  edition-orange-text: "hsl(21 85% 36%)"
  listen-green: "hsl(163 57% 27%)"
  ink: "hsl(0 0% 10%)"
  cover-stock: "hsl(0 0% 100%)"
  shelf-paper: "hsl(220 14% 98%)"
  pale-board: "hsl(220 6% 94%)"
  faded-ink: "hsl(220 5% 36%)"
  hairline: "hsl(220 6% 86%)"
  field-rule: "hsl(220 5% 56%)"
  misprint-red: "hsl(4 71% 41%)"
  night-stock: "hsl(220 9% 8%)"
  night-cover: "hsl(220 8% 11%)"
  night-board: "hsl(220 7% 15%)"
  night-ink: "hsl(220 14% 93%)"
  night-faded-ink: "hsl(220 7% 66%)"
  night-hairline: "hsl(220 7% 21%)"
  night-field-rule: "hsl(220 5% 46%)"
  night-edition-orange: "hsl(21 82% 54%)"
  night-edition-orange-text: "hsl(22 88% 64%)"
  night-listen-green: "hsl(162 42% 46%)"
  night-listen-green-text: "hsl(162 50% 56%)"
  night-misprint-red: "hsl(3 74% 62%)"
typography:
  display:
    fontFamily: "Cabin, Cabin Fallback, sans-serif"
    fontSize: "clamp(3rem, 1.8rem + 4.2vw, 4.5rem)"
    fontWeight: 600
    lineHeight: 1.04
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Cabin, Cabin Fallback, sans-serif"
    fontSize: "clamp(1.875rem, 1.45rem + 1.4vw, 2.25rem)"
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  page:
    fontFamily: "Cabin, Cabin Fallback, sans-serif"
    fontSize: "clamp(2.25rem, 1.7rem + 1.8vw, 2.75rem)"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  panel:
    fontFamily: "Cabin, Cabin Fallback, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  section:
    fontFamily: "Cabin, Cabin Fallback, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  entry:
    fontFamily: "Cabin, Cabin Fallback, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.35
  lead:
    fontFamily: "Cabin, Cabin Fallback, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.55
  read:
    fontFamily: "Cabin, Cabin Fallback, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.7
  body:
    fontFamily: "Cabin, Cabin Fallback, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  meta:
    fontFamily: "Cabin, Cabin Fallback, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.45
    fontFeature: "\"tnum\" 1"
rounded:
  none: "0px"
  control: "3px"
  hairline: "1px"
  round: "9999px"
spacing:
  hair: "4px"
  tight: "8px"
  row: "16px"
  gutter: "20px"
  card: "24px"
  section: "36px"
  column: "56px"
components:
  series-band:
    backgroundColor: "{colors.edition-orange}"
    textColor: "{colors.ink}"
    height: "64px"
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.shelf-paper}"
    typography: "{typography.meta}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
    height: "36px"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
    height: "36px"
  button-outline-hover:
    backgroundColor: "{colors.pale-board}"
  button-on-band:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.edition-orange}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
    height: "36px"
  button-play:
    backgroundColor: "{colors.listen-green}"
    textColor: "{colors.cover-stock}"
    rounded: "{rounded.round}"
    size: "44px"
  input:
    backgroundColor: "{colors.cover-stock}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "4px 12px"
    height: "40px"
  tab:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    padding: "0 16px"
    height: "36px"
  tab-active:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.shelf-paper}"
  card:
    backgroundColor: "{colors.cover-stock}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "24px"
  cover-md:
    backgroundColor: "{colors.cover-stock}"
    rounded: "{rounded.none}"
    width: "46px"
    height: "62px"
---

# Design System: Recapify

## Overview

**Creative North Star: "Pocket Edition"**

Every document is a mid-century colour-banded paperback. A library is a numbered run of editions on a white shelf, and each one carries a miniature cover whose printed bands say what you can do with it: an orange band means there is a summary to read, a green band means an audio recap can be heard. The interface is cover stock and ink: flat paper surfaces, near-black type, 1px ink rules around objects and 2px ink rules across sections, and one full-width orange series band across the top of every page.

Density is calm and list-first. Documents sit in ruled rows, not a card grid; there are no status pills. State is told by the form of the cover's bands (solid, striped, struck, dashed), so the shelf reads at a glance without opening anything. The theme follows the system light or dark preference, with a manual toggle in the series band. Light mode is cool white stock (the greys lean to 220°) so the orange band reads hotter by contrast; dark mode swaps to cool ink-black stock and pale cool type while the bands stay the same colours.

One family, Cabin, carries every level, a free self-hosted stand-in for the Gill Sans lineage these series covers were set in. The world rejects the grey card-grid SaaS library with coloured status pills.

**Key Characteristics:**
- A full-width edition-orange series band (64px) heads every page, with ink type on it.
- Miniature tri-band covers stand in for file icons.
- Band form carries document state; colour only names the edition.
- Flat paper surfaces, square corners on objects, 1px ink frames and 2px ink section rules.
- One cool grey hue (220°) in both themes: faintly cool paper in light, ink-black stock in dark.
- Cabin only, semibold for headings, tight tracking, tabular figures for counts and dates.
- System light/dark with a manual toggle.

## Colors

A two-colour print run on cover stock: publisher orange and deep green over neutral ink and faintly cool paper, with one red reserved for failure. Light neutrals share one cool hue (220°) at low saturation; dark neutrals sit on the same hue, so the two themes read as one system.

### Primary
- **Edition Orange** (`edition-orange`; night `night-edition-orange`): the series band behind the header, the solid and striped cover bands, the upload progress fill, the drag-active dropzone border, and the text-selection tint at 35%. It always carries ink type, never white.
- **Edition Orange Text** (`edition-orange-text`; night `night-edition-orange-text`): orange as type on paper, for "Summarizing…" and "Not ready yet" status words. The band orange is too light for text; this darker cut reads at 5.7:1 on shelf paper. Profile uses it for "Not verified yet".

### Secondary
- **Listen Green** (`listen-green`; night `night-listen-green`): the bottom band of a cover that has an audio recap, the round play button, the slider range and thumb ring. Used as text ("Read & listen") at the same value in light mode and a lifted `night-listen-green-text` in dark. Filled green controls carry white text in light mode and ink in dark.

### Neutral
- **Ink** (`ink`; night `night-ink`): all type, every 1px frame and 2px rule, the primary button, and the active tab fill.
- **Cover Stock** (`cover-stock`; night `night-cover`): card, cover, input and title-strip surfaces. Also the light gap in the striped band.
- **Shelf Paper** (`shelf-paper`; night `night-stock`): the page ground beneath the covers, a barely cool off-white, and the text colour on ink fills (primary button, active tab).
- **Pale Board** (`pale-board`; night `night-board`): cool grey hover fill for outline and ghost controls, muted tracks.
- **Faded Ink** (`faded-ink`; night `night-faded-ink`): cool slate for metadata, counts, helper copy and definition-list labels. 6.6:1 on shelf paper.
- **Hairline** (`hairline`; night `night-hairline`): default borders and the row dividers between editions.
- **Field Rule** (`field-rule`; night `night-field-rule`): input borders at rest, the `--input` token. Dark enough to find the field without focus: 3.3:1 on cover stock and 3.2:1 on shelf paper in light; 3.6:1 on night cover and 3.9:1 on night stock in dark. Focus then turns it to ink.
- **Misprint Red** (`misprint-red`; night `night-misprint-red`): the strike line across a failed cover, "Summary failed", destructive actions, the drag-reject border, and the icon and title of an error notice. Every other notice stays ink on cover stock in a 1px ink frame.

### Named Rules
**The Edition Colour Rule.** Colour names the edition, nothing else: orange means a summary, green means an audio recap, red means it failed. A new state never gets a new hue; it gets a new band form.

**The Ink-on-Orange Rule.** Anything set on edition orange is ink (`edition-ink`), never white. Orange used as type switches to Edition Orange Text.

**The One Cool Grey Rule.** Every neutral in both themes, other than pure ink and cover stock, sits at hue 220° with 5 to 14% saturation. A new grey joins that hue; it never drifts warm.

## Typography

**Display Font:** Cabin (falling back to "Cabin Fallback", then sans-serif)
**Body Font:** Cabin, the same family

**Character:** A humanist sans from the Johnston and Gill lineage, self-hosted as a variable font (400 to 700, roman and italic). Headings are semibold with slightly tight tracking, like a series title on a spine; body stays regular and open.

**Fallback:** "Cabin Fallback" is local Arial reshaped to Cabin's measured metrics (`size-adjust: 94%`, `ascent-override: 102%`, `descent-override: 26.5%`, `line-gap-override: 0%`), so the swap from fallback to Cabin doesn't reflow the page.

### Hierarchy
Each role is a Tailwind `text-<role>` token in `client/tailwind.config.js`; weight is set alongside it (600 for headings, 400 for text).
- **Display** (`text-display`, 600, fluid 48px to 72px, 1.04, -0.03em): the home hero only, capped near 14ch.
- **Title** (`text-title`, 600, fluid 30px to 36px, 1.15): home section heads ("How it works", the closing call to action).
- **Page** (`text-page`, 600, fluid 36px to 44px, 1.1, -0.02em): every product page's h1, the same size on every page: "Your library", a document's name, the account name, the 404.
- **Panel** (`text-panel`, 600, 28px, 1.2): the h1 inside a framed auth panel (log in, sign up, check your email).
- **Section** (`text-section`, 600, 24px, 1.25): section heads such as "Add a document", "Editions", "In short" and "Key points", usually on a 2px ink rule. A clear step above the 20px lead that follows.
- **Entry** (`text-entry`, 600, 18px, 1.35): a document or recap name in a list, dropzone prompts, small subsection heads.
- **Lead** (`text-lead`, 400, 20px, 1.55): the "In short" summary, the home hero subhead, single-message states.
- **Read** (`text-read`, 400, 17px, 1.7, max 68ch): the full summary, key points, the first-run intro and definition lists.
- **Body** (`text-body`, 400, 16px, 1.6): excerpts, step copy, descriptions, auth subtitles, nav, tabs. 16px is the floor for prose.
- **Meta** (`text-meta`, 400, 14px, 1.45, tabular figures): the edition line ("No. 3 · PDF · date · status"), counts, timestamps, captions, form hints and errors. Status words in it go semibold. 14px is reserved for labels and metadata, never sentences of prose.

Body copy, list items and definitions wrap with `text-wrap: pretty`. In dark mode the body picks up `letter-spacing: 0.006em` to offset light-on-dark thinning.

### Named Rules
**The One Family Rule.** Cabin carries every level, through the ten named roles above. Hierarchy comes from size and weight (400 vs 600), never from a second face, uppercase or letter-spaced caps.

**The Tabular Count Rule.** Every series number, count, percentage and time uses tabular figures.

**The Balanced Title Rule.** Every h1 to h3 wraps balanced (`text-wrap: balance`, set globally), so titles never strand a single word on a second line.

## Layout

A centered container with 20px side padding, 24px from 640px, and 32px from 1024px. Pages open with a white title strip (cover stock, hairline bottom border, 28 to 32px vertical padding) carrying the headline left and counts right, baseline-aligned.

The library is a two-column spread from 1024px: a fixed upload column (22rem, 24rem from 1280px) that sticks below the series band, and the edition list in the remaining width, 56px apart. Below 1024px the upload column stacks above the list. Once a reader has documents, the upload panel collapses below 1024px to a single row (small blank cover, "Add a PDF, Word or text file", the Choose a file button) so the library leads the page; the full panel returns from 1024px and always on first run. Home uses an asymmetric 1.15fr / 1fr hero grid.

A document page is a reading spread from 1024px: the summary keeps its 68ch measure in the left column, and the audio (the player, or the "Rather listen?" panel) sits in a right rail that fills the rest of the container and sticks below the series band, so you can listen while you read. Below 1024px the audio sits above the summary. The audio comes first in source order on every size.

The edition list is ruled, not gridded: a 2px ink rule opens it, each row is closed by a hairline, rows have 16px vertical padding and a series-number column (3rem) that folds into the edition line on phones. It reads newest first, while series numbers follow upload order, so No. 1 is always the first document ever added and sits at the bottom of the run.

Account-style pages (Profile) are a single 48rem column: the title strip, then a 2px-ruled section holding a definition list, then a separate hairline-ruled section for destructive actions, 64px below. Page bodies open 32px below the title strip (40px from 768px); title strips have 28px vertical padding (32px from 768px). Section rhythm is 36 to 48px between bands of content; reading measures cap at 68ch.

### Touch and small screens

On coarse pointers (the `touch:` variant, `@media (pointer: coarse)`), every control is at least 44px: default, small and icon buttons, inputs, tabs, menu items, the avatar and the drawer's close button. Mouse and trackpad keep the denser 32 to 36px controls. Standalone text links (the wordmark, "Library" back link, footer links, "Forgot password?", "Sign up") use the `.tap` utility, which grows the hit area to 44px without moving the layout. Edition titles need neither: the whole row is the link.

Sliders are a 44px touch band around a 20px thumb. They allow vertical panning, so a swipe that starts on the seek bar scrolls the page. The seek bar previews the time while dragging and seeks only on release.

Meta lines (type, date, status) wrap as whole items: each item carries its own leading dot, and the line clips the dot of any item that starts a new line. On screens shorter than 500px (phones in landscape) the series band scrolls away instead of sticking. The narrowest phones (under 360px) drop the small cover from the compact upload row.

Breakpoints are set in em (40, 48, 64, 80, 96em: the usual 640 to 1536px at default text size), so a reader who raises their browser text size gets the narrower layout instead of an overflowing one. Under reduced motion, drawers, dialogs and menus fade in place over 150ms instead of sliding or zooming; notices and the cover fill go still.

Every route sets its own page title ("Your library · Recapify", a document's file name, "Log in · Recapify"), and a "Skip to content" link appears on the first Tab press.

## Elevation & Depth

Flat. Surfaces are paper on paper, separated by tone (shelf paper vs cover stock) and by ink rules, not shadows. Hover on an edition row lifts it only to cover-stock white. The only shadows are the stock soft shadows on floating layers (dropdown menus, popovers, toasts), which sit above the page rather than on it.

### Named Rules
**The Printed Rule Rule.** Depth on the page is drawn, not cast: a 1px ink frame around an object, a 2px ink rule across a section.

## Shapes

Square objects, slightly softened controls, round only where the object is round. Covers, cards, the dropzone and edition rows have no radius. Buttons and inputs take a 3px corner (`control`). Round shapes are reserved for things that are round by nature: the play button, the avatar disc and the slider thumb.

Cover proportion is roughly 3:4 (38x52, 46x62, 70x96px, and 100x140px when a cover is page art) with a 1px ink border, a 30% band top and bottom, and two short title rules in the middle. The wordmark is the same cover in miniature (19x26px, 1.5px border) beside "Recapify".

## Components

### Buttons
Small, dark, decisive.
- **Shape:** gently squared corners (3px).
- **Primary:** ink fill with shelf-paper text, 36px tall, 16px side padding, 14px medium. Hover drops to 85% ink.
- **Outline:** 1px ink border at 80%, transparent fill, pale-board hover. Used for Retry, Log out, audio seek and secondary actions.
- **Listen outline:** the outline button recoloured in listen green (green border and text, 10% green hover wash) with a headphones glyph, for "Make audio" on a ready edition. Green because the action creates the audio edition.
- **Destructive outline:** the outline button in misprint red (red border and text, 10% red wash), kept in its own section away from routine actions; the confirm dialog then uses a solid red fill.
- **Ghost:** no border, pale-board hover; on the series band, hover is a 10% black wash.
- **On the band:** "Sign up" inverts to an ink fill with orange text.
- **Focus:** 2px ink ring offset 2px from the page.
- **Play:** a 44px listen-green circle with a white glyph in light mode and an ink glyph in dark (white on the dark-mode green would only reach 3.6:1); the one round button. It is flanked by square icon buttons for back and forward 10 seconds: a 24px counter-clockwise or clockwise rotate arrow at stroke 1.5 with "10" set inside it in 8px bold tabular figures.

### Tabs
- **Style:** a 1px ink frame holding square segments, 36px tall, 15px medium, counts in tabular figures at 70%.
- **Active:** the segment fills with ink and the text turns to paper. Inactive hover takes pale board.

### Cards / Containers
- **Corner Style:** square (0px).
- **Background:** cover stock.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Border:** 1px ink at 80%; the auth panels use full ink.
- **Internal Padding:** 24px, 32px on larger auth panels.

### Inputs / Fields
- **Style:** cover-stock fill, 1px field-rule border (at least 3:1 against the fill and the page in both themes), 3px corners, 40px tall, 16px text.
- **Focus:** border turns to ink with a 1px ink ring.
- **Dropzone:** a 2px ink frame on cover stock holding a large blank cover and the "Choose a file" primary button. Drag-active turns the frame orange with a 10% orange wash; reject turns it red and strikes the cover.

### Navigation
- **Series band:** full-width edition orange, 64px tall, sticky. Wordmark, nav links, theme toggle and avatar all in ink.
- **Links:** 15px medium; hover and the current page show a 2px underline offset 6px.
- **Avatar:** a 36px ink disc with orange initials.
- **Mobile:** below 1024px the links move into a left sheet behind a menu button.
- **Footer:** 48px below the page content, opened by a 2px ink rule, 14px faded-ink links.

### Edition Cover (signature)
The miniature cover tells a document's state by band form:
- **Ready:** both bands solid orange.
- **Read & listen:** top band orange, bottom band green.
- **Summarizing:** both bands striped, orange and stock at 135°, 3px stripes.
- **Waiting:** a dashed frame with empty dashed bands.
- **Failed:** a blank cover struck corner to corner with a 2px misprint-red line.
- **Blank:** a dashed, unprinted cover inviting the first upload.

When a summary finishes, its bands fill in solid with a left-to-right wipe (700ms, `cubic-bezier(0.16, 1, 0.3, 1)`), once. Reduced motion skips the wipe.

### Edition Row
Series number, cover, then the name (entry type), the edition line (label type, middots between fields, status word last) and a two-line excerpt at 80% ink. The whole row is a stretched link once the document can be opened; row actions sit above it.

- **Name:** clamped to two lines. Filenames offer a break after every `_`, `-` and `.` (a `<wbr>` after each), so they wrap at their own joints rather than mid-word; `break-words` is the fallback for a run with no joints.
- **Edition line:** each field (series number on phones, file type, date) is nowrap, so a date never splits. The status word takes its own line on phones and runs inline from 640px.
- **Actions:** "Make audio" (listen outline) on a ready edition and Retry (outline) on a waiting or failed one. Below 640px they sit in their own row under the text, 12px down; from 640px they move to the trailing actions column. The ghost Delete icon always stays in that trailing column, on every row and at every width.

### Not-found Page
The cover used as page art: a 100x140px failed cover (struck corner to corner in misprint red) beside the h1 "This edition doesn't exist" (36px, 48px from 768px), a faded lead line at 18px and two large actions in sentence case, a primary ("Back to your library", or "Back to home" when logged out) and an outline "Go back". Side by side from 640px, stacked on phones. A missing page is a misprinted edition, so it borrows the failed band form rather than an illustration.

### Definition List
The account record: rows of label and value on a 7rem (10rem from 640px) label column, 14px vertical padding, each closed by a hairline, reading size (17px). Labels in faded ink, values in ink; a status value is a semibold colour word (green "Verified", orange-text "Not verified yet"), never a badge.

### Named Rules
**The Band Form Rule.** Document state is carried by band form: solid, striped, struck, dashed. Never add a status pill or badge for it.

## Do's and Don'ts

### Do:
- **Do** head every page with the 64px edition-orange series band, set in ink.
- **Do** show a document's state with its cover's band form (solid, striped, struck, dashed), and its editions with colour (orange summary, green audio recap).
- **Do** open sections with a 2px ink rule and separate rows with hairlines.
- **Do** list editions newest first and number them by upload order (No. 1 is the first upload); repeat "No. N" in the document page's edition line.
- **Do** keep light-mode greys on the cool 220° hue.
- **Do** use Cabin for everything, semibold headings at -0.025em, tabular figures for numbers.
- **Do** call the audio product an "audio recap" everywhere.
- **Do** write labels and buttons in sentence case, with one vocabulary: "Log in" (never "Sign in"), "Continue with Google", and "code" rather than "OTP" in anything a person reads.
- **Do** let a large cover stand in as page art where a page needs an image, as the 404 does with a failed cover.
- **Do** keep the theme on the system preference by default, with the manual toggle in the header.
- **Do** keep objects square and controls at 3px; save full rounding for the play button, avatar and slider thumb.

### Don't:
- **Don't** build a grey card grid with coloured status pills.
- **Don't** introduce a new hue for a new state; give it a new band form.
- **Don't** set white type on edition orange.
- **Don't** add shadows to page surfaces; draw depth with ink rules.
- **Don't** add a second typeface, uppercase eyebrows or letter-spaced labels.
- **Don't** put a destructive action beside routine ones; give it its own ruled section.
