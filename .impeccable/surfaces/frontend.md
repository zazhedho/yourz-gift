---
version: 1
slug: "frontend"
primary_target: "frontend"
related_targets: []
---

# Surface brief: Yourz Gift frontend (all routes)

Scope: whole frontend redesign (landing `/`, auth, owner app under AppShell, public guest list `/g/:code`). Landing is Persuade; owner app is Operate; guest list is Operate with Persuade warmth. One shared world.

Audience/job: owners build and share gift lists for any celebration; guests (desktop and phone) reserve a gift without an account. Constraints: UI copy stays English, rewritten to sound natural and warm (no clumsy slogans). Purple and pink must stay. No invented testimonials, counts, or pricing. Existing tests and accessible names keep working.

## Direction contract

THESIS: Every gift list is a sheet of stickers; every gift is one die-cut sticker, and reserving it peels it off. Refuses the pastel-gradient-bubbles hero plus three equal feature cards.

OWN-WORLD: Saturated violet backing sheet (#4a1fb8 family, faint dot/kiss-cut texture) as the ground of hero and headers; gifts as glossy stickers with a thick white kiss-cut border, soft offset drop shadow, slight rotation on Persuade surfaces only; hot pink (#ff4fa3 family) for primary actions and "last one"; lilac and blush sticker fills; deep ink (#1c0b45) text. Reserved gifts become a dashed white ghost outline on the backing. Small printed labels (price, qty, priority) at constant scale. Display face Bricolage Grotesque (heavy), UI/body Figtree; self-hosted or Google Fonts.

STORY: Visitor understands a list is a sheet of wishes, believes guests won't double-buy because taken stickers visibly leave a ghost, and creates a list (owner) or reserves a sticker (guest).

FIRST VIEWPORT: Landing: full-bleed violet sheet; left, heavy display headline (natural English, e.g. "Wish for it. Share it. Nobody buys it twice." or better) with one supporting line and a pink sticker-button "Create your list"; right, a cluster of 3-4 sample gift stickers (labelled sample) with one half-peeled and one dashed ghost "Reserved by …". Nav: logo left, Sign in + pink sticker "Get started" right.

FORM: Kiss-cut sticker sheet, grounded candidate 5 of 7. seed:5ccb25ae4a5b0f8c

Signature interaction: reserving (guest) or reservation arrival (owner) peels the sticker (clip-path/transform curl, ~400ms exponential ease-out) leaving the ghost outline; reduced-motion swaps instantly. Each list shows peeled/total as its at-a-glance value.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
