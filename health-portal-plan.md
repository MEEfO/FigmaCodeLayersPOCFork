# Health Portal — signed-in patient prototype

Replace the starter page with a responsive UK-English patient dashboard and four connected views. Use fictional data only. Patients can book a demo appointment, request a repeat prescription and message their GP. Changes survive navigation but reset on refresh. No authentication, storage, external services or real clinical actions.

## Dashboard

- Keep a shared header with a Material Symbols health mark and **Health Portal** home action on the left. On the right, show a circular initials avatar, **Alex Taylor** and a visible, inactive **Log out** button. Keep the name visible when the header wraps.
- Lead with **Welcome back, Alex**. Use a centred, width-limited content area, generous whitespace and three equal-height cards in one desktop row. Stack them in reading order on narrow screens. Each has a prominent outlined symbol on a softly tinted theme surface, a short title and description, and a bottom-aligned live status with a directional arrow. Give each whole card one focusable action with a visible focus ring and hover treatment, not multiple competing links.

| Card | Description | Live status |
| --- | --- | --- |
| Appointments | View or book a GP appointment | Next visit date and time, or “No upcoming appointments” |
| Prescriptions | View medicines and request repeats | Number available to request, or “No repeats available” |
| Protected inbox | Read and send messages to your GP | Unread count or “All caught up” |

- Below the three cards, use one full-width, quieter **Your GP** card with a circular GP initials avatar, **Dr Priya Shah**, **Willow Lane Surgery**, and a **View GP details** affordance. Stack details as needed on mobile. Keep medicine names, visit reasons and message previews off the dashboard.
- Keep a simple footer on every view: **Help**, **Privacy policy**, **Terms of service**, **Download the mobile app**. Use inactive link-style components for these placeholders. Include a discreet “Demo only — use fictional details. Changes reset on refresh.” note.

## Interactions

Use dedicated pages with a consistent **Back to home** action, page heading and shared shell. Support browser Back. Keep multi-step actions inline; cancel returns to the section list without changing records.

1. **Appointments** (`/appointments`): show upcoming visits chronologically, plus one past visit. Each shows date, time, GP and surgery. **Book appointment** opens a choice of available in-person GP slots across the next three weekdays, followed by a review and **Confirm booking**. Require a selection. On confirmation, remove the slot, add the visit once, show a confirmation and update the dashboard’s earliest visit. If slots run out, show a reception contact option leading to GP details. No cancellation or rescheduling of existing visits.
2. **Prescriptions** (`/prescriptions`): list three fictional current medicines with strength and repeat status. Start with two available and one already requested. **Request repeat** shows the selected medicine and lets Alex confirm or cancel. Confirmation changes only that item to **Requested — awaiting GP review**, prevents repeat submission and updates the available count. Do not imply approval, dispensing or delivery.
3. **Protected inbox** (`/inbox`): list two fictional conversations with Dr Shah, one unread. Opening a thread shows chronological, sender-labelled messages and marks it read; returning to the list or home reflects the count. Provide **New message** to the fixed GP and **Reply** within a thread. Use a labelled multiline composer, reject blank submissions, trim text, render as plain text and prevent duplicate sends. Use the first line as the subject for new threads. Append the sent message, move the thread to the top and clear the composer. Preserve unsent drafts per conversation in memory until sent or explicitly discarded. No fabricated live replies. Show “For non-urgent messages only” and clarify that demo messages are not delivered. Do not claim real encryption or security.
4. **Your GP** (`/gp`): show the same GP and surgery, a short fictional professional profile, full UK postal address, surgery opening hours and reception number. **Contact reception** reveals the number and a **Copy number** action with success feedback; keep the number selectable if clipboard access is unavailable. Use a UK fictional-use number such as 020 7946 0123. Do not place real calls. Show **Change GP** as a clearly inactive action; no transfer flow or map integration.

## PrimeNG colour system

Use Lara’s built-in shades, not custom colour values. Keep the cards neutral and concentrate colour in the rounded icon tiles. These saturated tiles replace the softly tinted icon backgrounds described above. The main actions remain Indigo across every section.

| Role | PrimeNG token | Reference hex | Foreground and measured contrast |
| --- | --- | --- | --- |
| Primary: brand, Appointments tile and primary buttons | Indigo 600 | `#4F46E5` | White, 6.29:1 |
| Secondary accent: Prescriptions tile | Teal 500 | `#14B8A6` | Teal 950, 5.81:1 |
| Tertiary accent: Protected inbox tile | Amber 500 | `#F59E0B` | Amber 950, 6.97:1 |

- Indigo 500 narrowly misses the 4.5:1 text threshold with white. Use 600 instead, then 700 on hover and 800 when pressed. Keep the GP card quiet with a neutral avatar and Indigo navigation affordance.
- For compact status text on light surfaces use Indigo 600, Teal 700 and Amber 700 on the matching 50 tint (5.62:1, 5.25:1 and 4.84:1). Use neutral Lara text for titles and descriptions. Keep the inbox accent distinct from warning messages by using the envelope symbol and explicit unread count, not warning styling.
- In `app.config.ts`, use `definePreset` from `@primeuix/themes` to extend Lara with the Indigo primary scale and the light-mode overrides above. Preserve Lara’s dark-mode primary mapping (400, 300 hover, 200 pressed). In dark mode keep the same solid icon tile pairs and use 400 text on matching 950 tints for summaries. Reference PrimeNG tokens in styles; hex values here are for review only. Do not redefine semantic success, warning or error colours.
- Verify both modes: at least 4.5:1 for ordinary text and 3:1 for essential icons and focus indicators against adjacent surfaces. Keep distinct symbols and labels so the cards work without colour.

## Implementation

- Keep the existing Angular standalone, zoneless, hydrated app, PrimeNG 21 Lara preset, local Material Symbols Outlined font and current dependency versions. Remove starter markup, sample form styles and starter branding; update the document title and remove the Angular favicon reference. No new UI libraries, custom palette, external fonts or stock imagery.
- Use `src/app/app.*` for the persistent shell and router outlet. Define the five static routes in `app.routes.ts`, with home at `/` and unknown paths returning home. Keep the existing server prerender setup. Use one standalone component per view and a reusable dashboard card composition. Update the title on navigation and move focus to the destination heading. Use the same focus handling when opening inline steps and restoring their triggers.
- Use PrimeNG Card, Avatar, Button (including text/link variants), Tag, Message and the PrimeNG Textarea directive with Angular forms. Compose heading roles and levels, landmarks and labelled controls accessibly. Use a single PrimeNG button stretched over each card with an accessible name and associated status; no nested interactive targets. Use Lara semantic surface, primary, border, content, muted text, spacing, radius and focus tokens. Derive layout spacing and type hierarchy from the existing theme and inherited typography, not starter CSS. Use Material Symbols for calendar, medication, inbox, navigation and location. Hide decorative icons from assistive technology. Preserve contrast across theme modes, generous hit areas and reduced-motion preferences.
- Add one root-provided, in-memory Angular signal store with typed fixtures for patient, GP, visits, slots, medicines, conversations, messages and drafts. Compute card summaries from these records. Guard mutations by slot ID, medicine eligibility and non-empty message text. Keep selection and confirmation steps local to their pages. Provide polite status announcements for successful actions; do not rely on colour alone.
- Use `en-GB`, Europe/London time and 24-hour formatting. Generate fixtures from one shared reference date per session after hydration to avoid stale prerendered dates or hydration mismatches. Seed the existing upcoming visit after the offered slots so a new booking visibly changes the dashboard. Use stable record IDs and deterministic date inputs in tests. Do not put health details in URLs, logs, browser storage or network requests.

## Acceptance and verification

- Replace the starter greeting test in `app.spec.ts` with shell, dashboard and navigation assertions. Test booking and exhausted slots, renewal and duplicate prevention, read counts, draft retention, blank messages, sending and fresh-store reset. Include a weekend date case.
- Run the repository’s `ng test` in single-run headless Chromium mode and `ng build` using the installed Angular CLI. Check that all five static routes build and distinguish any existing bundle-budget warning from failures. Review changed templates and styles for design-system adherence.
- Check the dashboard at phone and desktop widths, keyboard traversal, visible focus, readable wrapped statuses and footer, and navigation back to the updated summaries. Confirm inactive controls do nothing, reception details remain available without clipboard permission, and refresh restores the fictional starting state. Report any checks that cannot be performed.
