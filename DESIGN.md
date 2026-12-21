---
name: Yourz Gift
description: A gift list as a sheet of stickers; reserving a gift peels it off and leaves a ghost.
colors:
  violet: "#4a1fb8"
  violet-dark: "#321184"
  violet-light: "#eee8ff"
  violet-edge: "#6040be"
  violet-copy: "#f0eaff"
  violet-surface: "#f1ecf9"
  pink: "#ff4fa3"
  pink-dark: "#a90f5b"
  pink-light: "#ffd3e8"
  lilac: "#e3d7ff"
  blush: "#ffe3f0"
  butter: "#fff0d4"
  butter-ink: "#715000"
  ink: "#1c0b45"
  ink-soft: "#51436f"
  muted: "#625677"
  paper: "#fffdfc"
  canvas: "#faf7ff"
  line: "#ded5ef"
  control-border: "#cbbfe1"
  white: "#ffffff"
  danger: "#a12645"
  success: "#176a4c"
typography:
  display:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "clamp(44px, 5.5vw, 70px)"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "clamp(31px, 4vw, 42px)"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Bricolage Grotesque, sans-serif"
    fontSize: "22px"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.035em"
  body:
    fontFamily: "Figtree, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Figtree, sans-serif"
    fontSize: "11px"
    fontWeight: 700
    lineHeight: 1.2
    fontFeature: "\"tnum\" 1"
rounded:
  label: "7px"
  control: "14px"
  button: "15px"
  card: "22px"
  sticker: "24px"
  sheet: "26px"
  round: "50%"
spacing:
  xs: "8px"
  sm: "12px"
  md: "18px"
  lg: "24px"
  xl: "36px"
components:
  button-primary:
    backgroundColor: "{colors.pink}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.button}"
    padding: "0 19px"
    height: "46px"
  button-primary-hover:
    backgroundColor: "color-mix(in srgb, #ff4fa3 70%, #ffffff)"
    textColor: "{colors.ink}"
  button-secondary:
    backgroundColor: "{colors.violet}"
    textColor: "{colors.white}"
    rounded: "{rounded.button}"
    padding: "0 19px"
    height: "46px"
  button-secondary-hover:
    backgroundColor: "{colors.violet-dark}"
  button-ghost:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    padding: "0 19px"
    height: "46px"
  button-ghost-hover:
    backgroundColor: "{colors.violet-light}"
  button-danger:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.white}"
    rounded: "{rounded.button}"
    height: "46px"
  input:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "10px 13px"
    height: "46px"
  sticker:
    backgroundColor: "{colors.lilac}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
  sticker-status-tab:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    padding: "3px 9px"
    height: "21px"
  sticker-status-tab-last-one:
    backgroundColor: "{colors.pink}"
    textColor: "{colors.ink}"
  sticker-action:
    backgroundColor: "{colors.white}"
    textColor: "{colors.violet-dark}"
    rounded: "9px"
    padding: "4px 8px"
    height: "29px"
  sticker-blush:
    backgroundColor: "{colors.blush}"
  sticker-butter:
    backgroundColor: "{colors.butter}"
  sticker-reserved:
    textColor: "{colors.white}"
    rounded: "{rounded.card}"
  printed-label:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.label}"
    padding: "2px 7px"
  backing-sheet:
    backgroundColor: "{colors.violet}"
    textColor: "{colors.white}"
    rounded: "{rounded.sheet}"
    padding: "25px"
  list-placeholder:
    backgroundColor: "{colors.blush}"
    textColor: "{colors.violet}"
    rounded: "17px"
    size: "54px"
  segment-active:
    backgroundColor: "{colors.pink}"
    textColor: "{colors.ink}"
    rounded: "10px"
    height: "38px"
  surface-card:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
---

# Design System: Yourz Gift

## Overview

**Creative North Star: "The Sticker Sheet"**

Every gift list is a sheet of stickers and every gift is one die-cut sticker on it. The ground is a saturated violet backing sheet with a faint dot texture; gifts sit on it as glossy lilac, blush and butter stickers with a thick white kiss-cut border, a masked diagonal gloss and a soft drop shadow, and faint dashed kiss-cut score lines run across the backing. When a guest reserves a gift the sticker peels away and what remains is a dashed white ghost outline on the backing, so "already taken" is visible at a glance and nobody buys twice.

The world is bright and personal rather than commercial. Violet carries structure (headers, hero sheets, the item grid's backing); hot pink is the one action color and the "last one" alarm; deep ink carries all text on light fills. Owner screens (Operate) keep stickers upright and dense; the landing and the public guest list (Persuade) may tilt them a few degrees. Small printed labels for price, quantity and priority stay at a constant small scale, like the print on a real sticker.

This world replaced an earlier pastel violet-to-pink gradient look with bubbles and three equal feature cards; that look is rejected.

**Key Characteristics:**
- Violet dotted backing sheet as the ground of every hero, page header and gift grid, with dashed score lines inset on the backing.
- White kiss-cut borders (6-7px on stickers and dialogs, 2px on buttons and flat surfaces).
- Pink buttons with ink text, outlined in white like a sticker.
- Reserved state as a 3px dashed white ghost outline, never a greyed-out card.
- Bricolage Grotesque heavy display over Figtree UI text; tabular numerals throughout.
- A few mini die-cut stickers drift slowly in the violet heroes, behind the content.

## Colors

A saturated violet sheet, one hot-pink action color, and soft candy fills for the stickers themselves.

### Primary
- **Backing-Sheet Violet** (violet): the ground of the landing hero, the landing sticker strip and closing call, auth pages, the sticky app header, page headers, list and profile heroes, and the gift grid. Always paired with the dot texture. Also the secondary button fill, the active state of view toggles, and the selection highlight.
- **Night Violet** (violet-dark): hover for violet fills, link color on light grounds, the floating action bar, and the mobile nav panel.
- **Pale Violet Wash** (violet-light): hover for ghost buttons and menu rows, quiet info panels inside dialogs.
- **Score-Line Violet** (violet-edge): the 1px outer edge of the backing sheet around gift grids and the sticker strip.
- **Violet Copy** (violet-copy): secondary copy and printed lines on violet grounds, and the footer band.
- **Violet Surface** (violet-surface): segmented-control tracks and the current-session row.

### Secondary
- **Hot Sticker Pink** (pink): every primary action (hover mixes it 70% with white), the active segment in pink segmented controls, the "last one" status strip and badge, the password meter, the focus ring. Text on it is always ink, never white.
- **Deep Raspberry** (pink-dark): text-weight pink on light grounds (link hover, icon tints, caret).
- **Pink Tint** (pink-light): the second word of the wordmark and link hover on violet.

### Tertiary (sticker fills)
- **Lilac Fill** (lilac): the default sticker fill and icon tiles.
- **Blush Fill** (blush): every second-in-three sticker, avatar fallbacks, and the placeholder tile for lists with no cover.
- **Butter Fill** (butter): every third sticker in the gift grid, the landing keepsake sticker, amber menu icon tiles (with **Butter Ink**, butter-ink, as their icon colour).

### Neutral
- **Deep Ink** (ink): all headings and body text on light grounds, and text on pink.
- **Soft Ink** (ink-soft): secondary copy, descriptions, meta.
- **Muted Plum** (muted): disabled text, placeholders, fine print.
- **Paper** (paper): dialogs, auth card, flat surfaces.
- **Canvas** (canvas): the page background behind owner screens.
- **Hairline** (line): dividers, panel borders, segmented-control tracks.
- **Control Border** (control-border): the 1px border on inputs, selects and search fields.
- **Kiss-Cut White** (white): sticker borders, button outlines, and all text on violet.
- **Error Wine** (danger) and **Thank-You Green** (success): destructive actions and validation only.

### Named Rules
**The Ink-on-Pink Rule.** Pink fills always carry ink (#1c0b45) text. White on pink is never used.

**The Sheet Is Violet Rule.** Any area that holds stickers or introduces a page is the violet dotted sheet: white dots at 9-12% alpha (`radial-gradient(... 1px, transparent 1px)`) on a 19-22px grid over violet. When a list or profile has a cover or avatar photo, it fills the hero almost opaque (95%), blurred 40px, scaled 1.2, darkened to 82% and saturated 130%. A scrim darkens only the copy side, not the whole photo: Night Violet at 68% fading to 60% by 38% and clear by 64% (left to right on desktop; top to bottom on phones, clearing at the bottom), with the dot texture over everything. Gradients between violet and pink are not part of this world.

## Typography

**Display Font:** Bricolage Grotesque (with sans-serif), weights 600-800 loaded, used at 800.
**Body Font:** Figtree (with sans-serif), weights 400-800.

**Character:** A heavy, slightly quirky grotesque for names and headlines, like the bold print on a sticker sheet, over a friendly geometric sans that stays legible in dense owner screens.

### Hierarchy
- **Display** (800, clamp(44px, 5.5vw, 70px), 1.1, -0.03em): the landing hero headline only, white on violet.
- **Headline** (800, clamp(31px, 4vw, 42px), 1.1): page-header titles on the violet sheet; gift-detail hero titles run clamp(35px, 4vw, 46px).
- **Title** (800, 22px, 1.1): list names on list stickers, section titles in panels and dialogs (20-25px). Compact gift stickers set the gift name at 18px, line height 1.15, clamped to two lines; landing stickers use 17-19px.
- **Body** (400, 16px, 1.55): all running text; descriptions cap at 54-65ch.
- **Label** (700-800, 11-12px, sentence case): printed sticker labels, status strips, the printed summary line (14px, 700, tabular) under list heroes. No uppercase labels.

### Named Rules
**The Constant Print Rule.** Price, quantity and priority labels stay at 11-12px with tabular numerals on every sticker size and viewport; they never scale up with the sticker or shrink below 11px.

**The Heavy Names Rule.** Gift names and list names use the display face at 800; everything a user reads to act uses Figtree.

## Layout

Content is centered in a 1160px page width with 24px gutters (16px under 780px). Owner screens sit on the canvas with 36px top and 64px bottom padding. The app header and the heroes of the list (owner), public list and profile pages bleed edge to edge and inset their content to the page width; index page headers (lists, friends, received, account) stay as 22px-radius violet panels inside the page width. The landing hero is a two-column grid (copy left, sample sticker sheet right) that stacks below 780px. Gift grids, list grids and received-gift grids are two columns, one column below 780px; the gift grid is tight (15px gap, 18px backing padding). Below the landing hero, a demonstration sheet of three stickers shows waiting, peeling and reserved. Spacing runs on loose steps of 8, 12, 18, 24 and 36px: 12px gaps between controls, 18px between cards and form rows, 24px for panel padding and section breaks. Breakpoints are 780px (nav collapses to a dropdown panel, grids go single-column, the sticker strip tightens but keeps three columns) and 540px (tighter stickers, thinner kiss-cut borders, the strip stacks vertically, stacked toolbars, dialogs dock to the bottom). Die-cut silhouettes, clipped corners and the owner hero's cover sticker are kept at every size.

## Elevation & Depth

Depth comes from stickers lifting off the sheet. Shadows are soft and violet-tinted, never neutral grey and never hard-edged. Flat surfaces get a gentle card shadow; stickers get a deeper two-layer drop; buttons have their own small lift that deepens on hover and flattens on press. A reserved sticker loses its shadow entirely: it is a hole in the sheet, not an object. Floating ambient stickers carry the sticker shadow as a `drop-shadow` filter that follows their contour, deepening at the top of each float (to 18% and 24%).

### Shadow Vocabulary
- **Card** (`box-shadow: 0 12px 28px color-mix(in srgb, var(--color-violet-dark) 12%, transparent), 0 3px 8px color-mix(in srgb, var(--color-violet-dark) 8%, transparent)`): paper surfaces, panels, empty states, menus, toasts.
- **Sticker** (`box-shadow: 0 8px 18px color-mix(in srgb, var(--color-violet-dark) 12%, transparent), 0 14px 28px color-mix(in srgb, var(--color-ink) 20%, transparent)`): gift stickers, landing and strip stickers, hero media, profile avatar.
- **Die-cut drop** (`filter: drop-shadow(0 8px 7px rgb(24 8 60 / .24))`): replaces the box shadow on clipped stickers so the shadow follows the cut outline; sticker artwork uses a lighter drop-shadow (0 3-4px 4px at 18-20%).
- **Button lift** (`box-shadow: 0 6px 15px rgba(35, 8, 79, .2)`, hover `0 9px 20px rgba(35, 8, 79, .24)`, active `0 3px 9px rgba(35, 8, 79, .2)`): pink and violet buttons.

### Named Rules
**The Ghost Has No Shadow Rule.** Reserved items drop fill and shadow and become a 3px dashed white outline on the violet sheet.

## Shapes

Generously rounded die-cut corners: 22px on surfaces and gift stickers, 23px on list stickers, 26-29px on sheets and large stickers, 14-15px on controls and buttons, 7px on printed labels. The white kiss-cut border is the defining edge: 6px on gift and strip stickers, 7px on landing and list stickers, dialogs and the auth card (5-6px on small phones), 2px on buttons, panels and toasts.

Landing and strip stickers are die-cut into their subject's silhouette rather than rectangles: organic elliptical radii for the moon, the waiting sticker and the ghosts (e.g. `46% 54% 50% 43% / 34% 37% 63% 66%`), a domed top for the keepsake (`50% 50% 24px 24px / 42% 42% 16px 16px`), each carrying a drawn inline SVG illustration slightly counter-rotated inside it. Phones keep the same silhouettes.

Gloss is a diagonal white sheen (118deg, peaking at 20-32% alpha) masked top-to-bottom so it fades out at both edges; it sits under the content and is removed on reserved ghosts.

Mini ambient stickers (heart, star, gift, dot) are drawn as SVG: a white cut line (a 9.5-unit stroke on a 48-unit shape, about 20% of its size) under an opaque candy fill, with a short white gloss stroke at the top-left; ghost minis are a 3.2-unit dashed white outline with no fill.

Kiss-cut score lines are 1px dashed white lines at 16-18% alpha, inset 11-12px inside the backing with a 21px radius (on the gift grid and the sticker strip) or drawn as rotated rounded outlines behind the landing sample stickers; nothing connects the strip's stickers.

One landing sample sticker has a turned corner: the sticker is clipped diagonally at the bottom-right (`clip-path: polygon(0 0,100% 0,100% 82%,82% 100%,0 100%)`) and the cut-off corner is shown folded back onto the face: a triangle over the top-left half of the corner box, shaded toward the crease (`linear-gradient(135deg, white 35%, color-mix(in srgb, lilac 74%, violet-dark) 100%)`). A `drop-shadow` filter on the wrapper replaces the box shadow so the shadow follows the clipped outline. The strip's mid-peel sticker uses the same clip, fold and wrapper drop-shadow. On Persuade surfaces stickers tilt between -4deg and 5deg; on owner screens they stay upright. Avatars are round or 13-17px rounded squares with a white border.

## Components

### Buttons
Sticker-like and confident: a filled chip with a white outline.
- **Shape:** 15px radius, 2px white border, 46px tall (38px compact, 48-56px for hero and sticker CTAs).
- **Primary:** pink fill, ink text, weight 800, 19px horizontal padding, button-lift shadow.
- **Hover / Focus:** lighter pink and a deeper lift over 160ms ease; focus is a 3px pink outline at 3px offset.
- **Secondary:** violet fill, white text, Night Violet on hover.
- **Ghost:** white fill, hairline border, no shadow, Pale Violet Wash on hover.
- **Danger:** Error Wine fill, white text.

### Chips and Segmented Controls
- **Style:** a 4px-padded track in a pale violet tint with a hairline border and 14px radius; segments are 38px tall, 10px radius, Soft Ink text.
- **State:** the active segment is pink with ink text for filters, violet with white text for view toggles.

### Cards / Containers
- **Corner Style:** 22px (surface-card and gift stickers); list stickers 23px.
- **List cards:** list stickers alternate lilac and blush; a list without a cover shows a 54px blush placeholder tile with a white border and a violet icon in place of the cover thumbnail.
- **Background:** paper for flat surfaces; lilac, blush and butter rotate through sticker grids.
- **Shadow Strategy:** card shadow for surfaces, sticker shadow for stickers (see Elevation).
- **Border:** 2px white on surfaces, 6-7px white on stickers.
- **Internal Padding:** 21-28px on panels, 2-10px inside compact gift stickers, 14-18px inside landing stickers.

### Inputs / Fields
- **Style:** white fill, 1px Control Border, 14px radius, 46px tall, 10px 13px padding; labels sit above at 14px weight 700.
- **Focus:** the global 3px pink outline.
- **Error / Disabled:** errors in Error Wine at 13px under the field; disabled fields go to a pale grey-violet with muted text.

### Navigation
The sticky app header is the violet dotted sheet, 76px tall, with a white logo tile, white heavy wordmark with a pink-tinted second word, and translucent white outline triggers (42px, 13px radius) that brighten on hover. Dropdowns are paper panels with 18px radius, card shadow and 12px-radius rows that wash Pale Violet on hover. Under 780px the nav collapses into a Night Violet panel with a white border.

### Gift Sticker (signature)
A gift is a compact 6px white-bordered sticker (22px radius) in a lilac, blush or butter fill with the masked gloss. The fill, border width and radius are per-card properties, so the peel layer always matches its card; owner grids rotate the fills in order, the public list picks the fill from the item's priority. Its status is a corner tab at the top-left: 11px weight 800 ink on 78% white, its bottom-left corner notched off 9px with clip-path, turning pink when one is left; on owner screens a 25px archive button sits opposite. Below: a 72px thumbnail with a 3px white border, the gift name in the display face (18px, two lines max), a two-line description, printed labels, and the shop source. Actions sit inline in a short footer as 29px white chips (9px radius, 11px weight 800 Night Violet text) with 27px reorder arrows in a row; on the public list the footer is one full-width 36px pink Reserve button. Reserved gifts become the ghost: transparent fill, 3px dashed white border, white text, faded thumbnail, translucent tab. On reservation a separate peel layer (in the card's own fill, border and radius, with the sticker shadow and the gift name centred in Bricolage Grotesque 800 at 20px; clipped to the card on the public list) sits over the item and curls away from the bottom-right corner in 400ms (`cubic-bezier(.19, 1, .22, 1)`): its clip-path folds back, it lifts up to the right and tilts up to 17deg while fading out, revealing the ghost underneath. Under reduced motion the layer is not rendered and the ghost appears instantly.

### Sticker Strip
Below the landing hero, a demonstration sheet on its own violet backing with an inset score line holds three stickers: one waiting (lilac, organic silhouette), one mid-peel (blush, clipped corner with the folded flap) and one dashed white ghost ("Reserved by Dina"). Each has a slight tilt, a drawn illustration (58px, 44-48px on phones), an 18px display name, a printed status label below the name (white-outlined on the ghost) and a 13px caption. No connector line; it stacks vertically at 540px and below.

### Floating Stickers (ambient)
A purely decorative layer of six mini die-cut stickers (lilac heart, butter dot, blush gift, pink star, and two dashed ghost outlines) in the violet heroes of the landing, owner and public list, profile and auth pages. They sit beneath the content (z-index 0, content at 2), are hidden from assistive tech, and ignore pointer events. Each is 38-52px, rests at a tilt of 7-12deg, and floats on its own 6.8-9.8s ease-in-out cycle with staggered start offsets: it rises 20px with a 3px sideways drift, an extra 3deg turn and a 4% scale-up, its shadow deepening at the top. Ghosts float without a shadow. Placement keeps them in the margins (about 4-8% from the edges, or the open middle of the landing). Phones show at most four, at 36-40px: one on list and profile heroes, two on the landing, four across the top of auth pages, each in a spot that clears the copy. Under reduced motion they are static.

### Printed Summary Line
Under each list hero a single line of printed text gives the at-a-glance state, e.g. "1 of 4 gifts reserved · 3 still available": 14px Figtree 700, Soft Ink, tabular numerals. The profile hero uses the same device for its stats: one 13px weight-700 line in Violet Copy (11px on phones) with dimmed separators. Printed lines replace stat tiles everywhere; no hero carries metric tiles.

### Printed Label
Small flat labels for price, quantity and priority: 11px weight 700 ink text on 74% white, 1px faint ink border, 7px radius, 2px 7px padding. Prices print as the currency code followed by an id-ID grouped amount with dot separators ("IDR 125.000").

## Do's and Don'ts

### Do:
- **Do** put every page introduction and every grid of gifts on the violet dotted sheet.
- **Do** give every live gift a 6-7px white kiss-cut border, a candy fill, the masked gloss and the sticker shadow.
- **Do** cut landing and story stickers into their subject's silhouette, and use a drop-shadow filter on any clipped sticker.
- **Do** show taken gifts as a 3px dashed white ghost on the sheet, with no fill and no shadow.
- **Do** use pink only for primary actions, the active filter, focus and the "last one" state, always with ink text.
- **Do** keep printed labels at 11-12px with tabular numerals regardless of sticker size.
- **Do** state list and profile counts as one printed line ("1 of 4 gifts reserved · 3 still available"), not metric tiles.
- **Do** tilt stickers (-4deg to 5deg) only on the landing and public guest list.

### Don't:
- **Don't** use violet-to-pink gradients, gradient bubbles, or a row of three equal flat feature cards; a sequence of three is told with differently shaped, tilted stickers on a backing strip.
- **Don't** put white text on pink.
- **Don't** grey out reserved gifts in place; they leave the sheet as a ghost.
- **Don't** use neutral grey or hard-edged offset shadows; shadows are soft and violet-tinted.
- **Don't** rotate gift stickers on owner screens, where they must stay scannable (ambient floating stickers in heroes are exempt).
- **Don't** let ambient stickers overlap or sit above content; they stay in the margins, few in number, and still under reduced motion.
