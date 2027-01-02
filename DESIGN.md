# Design System: DJKridP — Ultraviolet

Design system for `index.html` and `src/App.tsx`. One page, one world: a DJ's site rendered as a violet-lit night — lowercase display type, hairline rules and one saturated violet signal spent like a spotlight, not a conversation. Source of truth for tokens is `css/variables.css`; modular component styles live in `css/components/*.css`, imported through `css/index.css` and bundled by Vite (with Tailwind CSS 4 token bridging in `css/tailwind.css`).

## 1. Visual Theme & Atmosphere
Cold, violet, after-hours — the atmosphere of a small club at 2am translated into hairline rules and oversized lowercase type. The site should feel lit by a single UV lamp: deep violet ground, pale lilac ink, one saturated violet that marks whatever is alive right now. Density is moderate — breathing room everywhere, but every element earns its place. Motion is restrained: one marquee, snap-fast hovers, GSAP scroll reveals, nothing ambient.

## 2. Color Palette & Roles
- **Violet Night** `#1E1B4B` (`--midnight-base`) — Page canvas in dark mode. Never pure `#000`.
- **Lilac Paper** `#F5F3FF` (`--midnight-base` in light) — Page canvas in light mode.
- **Pale Lilac** `#EDE9FE` (`--on-surface`) — Primary text and headline ink in dark mode.
- **Deep Violet Ink** `#1E1B4B` (`--on-surface` in light) — Primary text in light mode.
- **Violet Variant** `#A78BFA` / `#6D28D9` (`--on-surface-variant`, `--outline-variant`) — Secondary text, metadata, captions, hairlines.
- **Panel Indigo** `#312E81` (`--surface`, `--surface-container`) — Elevated surfaces: embeds, chat panel, dropdowns.
- **Ultraviolet** `#8B5CF6` (`--color-acid`) — THE accent. CTAs, hover states, marquee text, live states, the "next stream" row. Only accent permitted. Light mode uses `#7C3AED`.
- **Violet Ink** `#1E1B4B` / `#F5F3FF` (`--on-primary`) — Text placed on accent fills, never white-on-accent.
- Error states use the Material error ramp (`--error`, `--error-container`) — only inside forms/chat, never as decoration.

Every color and font goes through a `:root` token. No literal hex or `font-family` outside `variables.css`.

## 3. Typography Rules
- **Display:** `Outfit` (Google Fonts, weights 300–700) — lowercase only, `letter-spacing: -0.02em`, hierarchy from scale and weight. Hero `clamp(3.5rem, 15vw, 12rem)`, `line-height: 0.95`.
- **Body:** `Outfit` (300–700) — 1rem base, descriptions in Violet Variant.
- **Mono:** `Onest` (Google Fonts, weights 400/700) — ALL metadata: nav links, dates, times, badges, footer, section labels. Sentence or lowercase, `letter-spacing: 0.05–0.1em`. Mono is the connective tissue of the after-hours flyer aesthetic.
- **Fallbacks:** Archivo Black, Hanken Grotesk and JetBrains Mono remain as fallback faces in the font stacks.
- **Icons:** Inline SVGs — chat affordances and UI glyphs only, never emoji.
- **Banned:** Inter, system defaults, serif. No gradient text, no outlined/hollow display type.

## 4. Page Structure
Floating pill navbar (desktop, ≥769px) → fixed announcement marquee (34px) → `#home` hero → `#about` → `#tours` → `#streams` → `#works` → `#contact` → footer. Floating AI chat orb bottom-right. Language dropdown (DE/EN) and sky-toggle inside the pill. Mobile (<769px): bottom-sheet menu.

- **Floating Pill Navbar** — centered `position: fixed` capsule (`border-radius: 999px`, max-width 800px), Violet Night background, 1px Ultraviolet border, violet glow shadow. Wordmark left, mono nav links center, actions right. Reading-progress bar runs along the capsule's top edge via `::after` + `--scroll-progress`.
- **Announcement bar** `.twitch-banner` — Violet Night band, 1px bottom hairline, accent-colored display-type marquee text (20s linear `translateX` loop). The flyer's rotating sticker — the only perpetual animation besides hover feedback.
- **Hero** — `min-height: 100dvh`, left-aligned inside the centered container. `DJKRIDP` in Outfit uppercase at 15vw (brand wordmark keeps Acid Poster uppercase), one mono subtitle line beneath. No image, no arrows, no "scroll to explore". The empty space is the composition.
- **Section titles** `.section-title` — display type uppercase, left-aligned above the section's hairline. Unnumbered; numbering lives in the works list instead.
- **Tours** `.country-list` — a flat roster of countries played, display-type names in hairline-divided cells. A setlist of places, not a table of dates.
- **Streams** `#streams` — Twitch schedule rendered as baseline-aligned list rows (`twitch-schedule-item`): mono date | mono muted time | title | muted category. Hairline under each row, subtle row hover fill. The upcoming row turns accent; canceled rows are struck through at 50% opacity. Section stays `hidden` until `/api/twitch-schedule` returns real data — never shows a skeleton or an empty state.
- **Werke** — numbered work rows (`.work-row`: mono `01`/`02`/`03` + text block) followed by framed embeds: Spotify artist, SoundCloud album (with credits), two YouTube videos (click-to-load `.yt-facade` thumbnails before mounting iframe), and Twitch live player with `.twitch-live-status` mono text indicator that turns accent when live. Spotify/SoundCloud iframes lazy-load via `data-src` + `IntersectionObserver`.
- **Contact** — booking links and socials in the same hairline/mono grammar.
- **Footer** — Violet Night, top hairline, lowercase wordmark + marquee.
- **AI chat** — circular orb button bottom-right (WebGL strands treatment in the Ultraviolet palette), opens a Midnight/Panel Indigo panel with hairline borders; header with clear/close buttons, message list, single-layer floating input capsule (`rounded-lg`, `28px` fixed radius so multiline stays clean), and flush bottom confirm modal actions.

## 5. Component Stylings
- **Radius tokens (Soft-Rave scale in `css/variables.css`):** `--border-radius-sm: 12px` (rows/inputs), `--border-radius-md: 20px`, `--border-radius-lg: 28px` (panels, embeds, floating chat input), `--border-radius-pill: 999px` (circular buttons, quick-question pills, the navbar capsule).
- **Buttons:** Primary = accent fill + violet-ink text. Secondary = 1px hairline border + ink text → hover inverts to accent. `transition: 100–150ms` max, never `transition: all`.
- **Cards:** BANNED as decoration. Content groups use 1px hairline borders or naked negative space. Tour cards stack via sticky/GSAP pinning.
- **Embeds:** 1px hairline frame, Panel Indigo header strip labeled in mono. The iframe/facade is content, the frame is design.
- **Inputs:** Dark surface field (`--surface-container-low`) + 1px hairline, focus = accent border/outline.
- **Badges/Tags:** Mono lowercase text, 1px hairline border. The "next stream" marker is a small accent dot inline before the title; live status is accent mono text.
- **Shadows:** violet-tinted (`rgba(139, 92, 246, …)`) — flat cards reserved for floating overlay panels and the navbar capsule.
- **i18n:** German is the default document language; every visible string switches via keys in `src/i18n.tsx` (`de` and `en` entries), syncing `document.title`, meta description, and canonical/OG tags.
- **Bilingual dates:** schedule dates/times format through `Intl.DateTimeFormat` with the active locale — never hardcode a format string.

## 6. Layout Principles
- Single centered `.container`, capped width — gutters grow at wide viewports, the measure does not.
- `html` and `body` use `overflow-x: clip`. No `100vw` on content; `scroll-margin-top: var(--header-offset)` on sections so anchors clear the fixed chrome.
- GSAP ScrollSmoother wraps `#smooth-wrapper > #smooth-content`; ScrollTrigger drives section reveals. Normal document flow — no pinned/stolen scroll.
- Section spacing via `--spacing-section-lg` (120px) / `--spacing-section-sm` (64px) tokens, separated by hairlines.
- Below 768px every multi-column layout collapses to a single column. Display type scales via `clamp()`; tap targets ≥44px; nav collapses to the mobile bottom-sheet.

## 7. Motion & Interaction
- **One marquee:** the announcement bar, `transform` translateX only, linear, 20s.
- **Hovers snap:** 100–150ms max (`--transition-fast`/`--transition-base`). State changes flip like print — underline, invert, done.
- **Scroll reveals:** `opacity` + `translateY(8px)` via GSAP, `cubic-bezier(0.16, 1, 0.3, 1)` feel, sibling stagger ~60ms.
- **Pinned scrub (Tours):** ≥1024px + pointer:fine — `#tours` pins while `.tours-grid` becomes a horizontal track scrubbed `x: 0 → -(overflow)`; cards stay a wrapping grid below 1024px.
- **Anchor jumps:** ScrollSmoother smooth-scroll (`scrollTo`), no View Transitions.
- **Glow cursor:** WebGL fluid-light trail (`glow-cursor.js`), pointer:fine only.
- **SVG wordmark:** footer `DJKRIDP` is outlined `<svg><text>` (`textLength` = full width); static, no animation.
- **Animate only `transform` and `opacity`.** Never `width`/`height`/`top`/`left`, never filters.
- **No ambient motion:** no breathing, floating, or drifting backgrounds. Static is a feature.
- `prefers-reduced-motion`: all animation off; content is fully visible and functional with scripting off (progressive enhancement — embeds are `data-src`, schedule section simply stays hidden).

## 8. Anti-Patterns (Banned)
- No amber/orange accent, no purple-to-blue gradients, no glow halos beyond the capsule shadow
- No gradients of any kind — flat fills only
- No glassmorphism, no backdrop-blur, no frosted panels
- No pure black `#000`, no pure white `#FFF`
- No centered hero text, no scroll arrows, no "scroll to explore"
- No Inter, no serif fonts, no emoji in UI
- No equal-width card grids
- No placeholder copy, no stock photos, no invented metrics/testimonials
- No AI copywriting: "Elevate", "Unleash", "Next-Gen", "Seamless"
- No fake stats ("99.99%", "10K+ listeners")
