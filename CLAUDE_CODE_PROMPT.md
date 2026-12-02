# Build prompt: Peller one-page site

Paste everything below the line into Claude Code, started inside this `Peller_Site` folder (the one that already contains `images/`).

---

Build a one-page website for **Peller**, a small outerwear brand. The design is already decided; follow this spec closely and do not add sections, slogans, taglines or marketing copy that are not listed here. Where real text is missing, keep the `[bracket]` placeholder exactly as written so the owner can fill it in.

## 1. Hard constraints

- Plain **HTML, CSS and JavaScript only**. No frameworks, no build step, no npm packages, no CDN scripts. The only external request allowed is one Google Fonts stylesheet.
- The site must work by double-clicking `index.html` (the `file://` protocol). So: no `fetch()` of local files and no ES module imports. Load scripts with ordinary `<script src>` tags.
- **All content lives in one file, `content.js`**, which defines a single global `window.SITE`. `script.js` builds the lookbook, product list and collage from it. Swapping a photo or product must only require dropping a file in `images/` and editing one entry in `content.js`. Put a short comment block at the top of `content.js` explaining how to do that in plain language.
- Images may be any size or aspect ratio. Every image slot uses `object-fit: cover` (or `contain` for product shots) so new photos never break the layout.
- Semantic, accessible markup: real `<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`, `<button>`, `<a>`. Every image has alt text from `content.js`. Visible keyboard focus. Text contrast at least 4.5:1. Touch targets at least 44px.
- Respect `prefers-reduced-motion: reduce`: when set, disable all animation in section 7.

## 2. Files to create

```
index.html
style.css
content.js        <- all editable text, photos and settings
script.js         <- renders from content.js, accordion, motion
README.md         <- how to run, how to swap photos/products, how to deploy
ai_log/Peller_AI_Log.md   <- see section 9
images/           <- already exists, do not rename the files
```

Existing files in `images/`:

| File | What it is |
|---|---|
| `peller-logo.svg` | The wordmark as a vector. It uses `fill="currentColor"`, so inline it in the HTML and set its color with CSS. |
| `look-hood.jpg` | Model in a black hooded shell, hood up, head bowed |
| `look-bomber-standing.jpg` | Model standing in a black bomber and cap, hands clasped |
| `look-cap-bomber.jpg` | Model in a cropped bomber, hand raised to cap brim |
| `portrait-cap.jpg` | Close-up portrait in a Peller cap (not used on the page right now; keep it available) |
| `jacket-quilted-bomber.jpg`, `jacket-chore.jpg`, `jacket-hooded-shell.jpg`, `jacket-raw-denim.jpg`, `jacket-zip-harrington.jpg`, `jacket-black-denim.jpg` | Product shots on pure white |

## 3. Design tokens

Define these as CSS custom properties on `:root`.

| Token | Value | Use |
|---|---|---|
| `--ink` | `#0B0B0D` | Page background, text on white |
| `--paper` | `#F2F1ED` | Text on dark |
| `--white` | `#FFFFFF` | Product band background |
| `--muted-dark` | `#8E8E94` | Small labels on dark |
| `--muted-light` | `#5B5B60` | Small labels on white |
| `--body-light` | `#3A3A3F` | Paragraph text on white |
| `--line` | `rgba(242,241,237,0.14)` | Line art and the About box border |
| `--accent` | `#2B2BFF` | Screen frame, plus signs, contact button |

Fonts (Google Fonts): **Oswald** 200 and 300 for large uppercase display type, **Inter Tight** 400/500 for body and nav, **JetBrains Mono** 400 for small labels (11px, uppercase, letter-spacing 0.04em).

The page background is `--ink` everywhere except the product band.

## 4. Page structure, top to bottom

### 4.1 Screen frame
A `position: fixed; inset: 0` element with a 1px `--accent` border, `pointer-events: none`, above everything. It frames the viewport at all times.

### 4.2 Top bar
Sticky at the top, 60px tall, transparent, always visible. Logo on the left (16px tall), four links on the right: **Lookbook, Jackets, About, Contact**. Inter Tight 12px, weight 500, uppercase, letter-spacing 0.06em. Give the whole bar `color: #fff; mix-blend-mode: difference` so it stays readable over dark sections, photos and the white band. Links smooth-scroll to their sections. No hamburger and no overlay menu; on phones the links wrap or shrink but stay visible.

### 4.3 Opening (hero)
Full viewport height (min 640px), `--ink` background.

- **Line art behind everything:** one inline SVG, centered, stroke `--line`, 1px, no fill: three concentric circles (radii 200, 310, 430 on a 1440-wide reference), one wide ellipse (rx 700, ry 170), one horizontal line and one vertical line through the center. All three circles must be fully visible, never cropped by the section edge; scale the SVG down on smaller screens to keep them whole.
- **Portrait:** centered frame about 400 x 580px (max 70% of width) showing `look-cap-bomber.jpg` with the **negative** effect (section 6). Object-position `center 30%`.
- **Logo:** the wordmark laid across the portrait, about 86% of the page width, vertically centered on the portrait, with `mix-blend-mode: difference` and white fill, so it reads white on the dark page and inverts where it crosses the light photo. This is the page's `<h1>` (logo plus visually hidden text "Peller").
- **Bottom row** (mono labels, `--muted-dark`): "Scroll ↓" on the left linking to the lookbook, "Est. [Year]" on the right.
- No tagline or other text.

### 4.4 Lookbook (`#lookbook`)
A compact overlapping stack of three photos on plain `--ink`. No captions, no borders, no shadows, no line art. Reference layout at 1440 wide, section height about 1180px, `overflow: hidden`:

| Order (back to front) | Image | Effect | Position |
|---|---|---|---|
| 1 | `look-hood.jpg` | film | left -3%, top 70px, width 45%, height 780px |
| 2 | `look-cap-bomber.jpg` | plain | right -4%, top 0, width 38%, height 700px |
| 3 | `look-bomber-standing.jpg` | ghost | left 33%, top 330px, width 37%, height 900px (runs past the bottom edge and is cut off) |

Photos 1 and 2 run off the screen edges on purpose. On phones (under 700px) keep the overlap idea but simplify: stack them vertically, each about 86% wide, alternating left and right alignment, each overlapping the previous by about 60px.

### 4.5 Products (`#jackets`)
A **white band** (`--white` background, `--ink` text, about 56px vertical padding) that starts directly under the lookbook. No heading, no divider lines, no numbers, no prices, no size picker.

One row per product from `SITE.products`. Each row is a full-width `<button aria-expanded>` laid out as a grid: a 132 x 132px thumbnail (product photo, `object-fit: contain`, white background so the photo blends into the band), then the product name in Oswald 300, uppercase, `clamp(36px, 5.6vw, 84px)`, then a `+` in `--accent` at the far right (becomes `−` when open).

Clicking a row opens it as an accordion; only one row is open at a time, clicking the open row closes it, and the first row is open on load. The open panel has two columns (stacking on phones):
- left: the same product photo large, in a 5:4 box, `object-fit: contain`, white background;
- right: the product description (15px, `--body-light`, max 440px wide), then a button **"Contact about this piece"** (`--accent` background, white text, 48px tall) linking to the Instagram URL in `SITE.instagramUrl`, opening in a new tab.

### 4.6 Collage (`#gallery`)
Directly under the white band with no gap. An edge-to-edge mosaic with **no gaps between tiles**: a 12-column grid with 6 rows of 150px. Each tile is a zoomed-in crop of a lookbook photo (never the whole photo) with an effect. Crop with `object-fit: cover`, `object-position` set to the focus point, and `transform: scale(zoom)` with `transform-origin` at the same focus point.

| Tile | Columns | Rows | Image | Effect | Zoom | Focus (x y) |
|---|---|---|---|---|---|---|
| 1 | 1–4 | 1–6 | `look-hood.jpg` | film | 1.5 | 50% 30% |
| 2 | 5–7 | 1–2 | `look-cap-bomber.jpg` | negative | 2.2 | 50% 12% |
| 3 | 8–12 | 1–3 | `look-bomber-standing.jpg` | plain | 1.5 | 50% 22% |
| 4 | 5–7 | 3–6 | `look-cap-bomber.jpg` | crt | 1.7 | 50% 55% |
| 5 | 8–10 | 4–6 | `look-bomber-standing.jpg` | film | 2.6 | 28% 52% |
| 6 | 11–12 | 4–6 | `look-cap-bomber.jpg` | film | 2.4 | 50% 90% |

Tile 5 is meant to show the jacket sleeve/arm; after building, look at it and nudge the focus point if it is mostly backdrop. On phones use 6 columns and let tiles span 3 or 6 columns in the same order.

### 4.7 About (`#about`)
A single bordered box (1px `--line`, 40px padding, max-width 620px) aligned to the **right** side of the page, about 80px below the collage. Inside: a mono label "About Peller", then `SITE.about` at 26px, line-height 1.25. No photo. This is about the brand only, not a designer bio.

### 4.8 Footer (`#contact`)
About 140px of space above. First the wordmark at full content width, `--paper` fill at 8% opacity. Below it, one row of mono labels at the very bottom of the page: "Instagram — @pellerpellerpeller" (links to `SITE.instagramUrl`), "© 2026 Peller", and "Top ↑" pushed to the far right. No divider line, no email, no link columns.

## 5. content.js shape

```js
window.SITE = {
  established: "[Year]",
  year: "2026",
  instagramHandle: "pellerpellerpeller",
  instagramUrl: "https://www.instagram.com/pellerpellerpeller/",
  about: "[Two or three sentences about the brand: what Peller is and what it makes.]",

  hero: { image: "images/look-cap-bomber.jpg", effect: "negative", focus: "50% 30%",
          alt: "Model in a black bomber jacket and cap, shown as a photo negative" },

  lookbook: [
    { image: "images/look-hood.jpg", effect: "film", focus: "50% 35%", alt: "Model in a black hooded shell jacket with the hood up, head bowed" },
    { image: "images/look-cap-bomber.jpg", effect: "plain", focus: "50% 20%", alt: "Model in a cropped black bomber and cap over a white tee" },
    { image: "images/look-bomber-standing.jpg", effect: "ghost", focus: "50% 20%", alt: "Model in a black bomber jacket and cap, hands clasped" }
  ],

  products: [
    { name: "Quilted collar bomber", image: "images/jacket-quilted-bomber.jpg", alt: "Black bomber jacket with a quilted collar, laid flat", description: "[One or two sentences about this jacket: fabric, fit, details.]" },
    { name: "Chore jacket", image: "images/jacket-chore.jpg", alt: "Washed black chore jacket, laid flat", description: "[One or two sentences about this jacket: fabric, fit, details.]" },
    { name: "Hooded shell", image: "images/jacket-hooded-shell.jpg", alt: "Black hooded shell jacket, laid flat", description: "[One or two sentences about this jacket: fabric, fit, details.]" },
    { name: "Raw denim trucker", image: "images/jacket-raw-denim.jpg", alt: "Indigo raw denim trucker jacket, laid flat", description: "[One or two sentences about this jacket: fabric, fit, details.]" },
    { name: "Zip harrington", image: "images/jacket-zip-harrington.jpg", alt: "Black zip-front collared jacket, laid flat", description: "[One or two sentences about this jacket: fabric, fit, details.]" },
    { name: "Black denim trucker", image: "images/jacket-black-denim.jpg", alt: "Black denim trucker jacket, laid flat", description: "[One or two sentences about this jacket: fabric, fit, details.]" }
  ],

  collage: [ /* the six tiles from 4.6: { image, effect, zoom, focus, cols: [1,4], rows: [1,6], alt } */ ],

  motion: { /* see section 7 */ }
};
```

Adding a seventh product object must just work. The lookbook is designed for exactly three photos; if the array has more, use the first three.

## 6. Photo effects (reusable)

Build each effect as a CSS class applied to a wrapper `<figure class="photo fx-NAME">` so any photo anywhere can switch effect by changing one word in `content.js`. The wrapper is `position: relative; overflow: hidden; isolation: isolate; background: #000`. All photos are shown in black and white as a base.

| Effect | Recipe |
|---|---|
| `plain` | `filter: grayscale(1)` |
| `film` | `filter: grayscale(1) sepia(0.45) contrast(1.1) brightness(1.05)`; grain overlay at 0.8 opacity; dark-corner vignette (`radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.75) 100%)`); an orange light leak on the left edge (`linear-gradient(90deg, rgba(255,120,40,0.45), transparent)`, 45% wide, `mix-blend-mode: screen`) |
| `negative` | `filter: grayscale(1) invert(1) contrast(1.2)`; grain at 0.4 |
| `photocopy` | `filter: grayscale(1) contrast(4) brightness(1.15)`; coarse grain at 0.9 |
| `ghost` | The main image plus three extra copies behind it, shifted right by 18px, 36px and 54px at opacity 0.5, 0.3 and 0.18; main image on top with `mix-blend-mode: lighten`. `script.js` adds the copies. |
| `crt` | `filter: grayscale(1) contrast(1.4)`; thick scan lines (`repeating-linear-gradient(to bottom, rgba(0,0,0,0.55) 0 2px, transparent 2px 5px)`); vignette. Black and white only, no green. |

**Grain:** one shared inline SVG filter (`feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2"` then `feColorMatrix type="saturate" values="0"`) applied to an overlay element with `mix-blend-mode: overlay`. Overlays are pseudo-elements or `aria-hidden` children and never block clicks.

Also include `photocopy` even though no photo uses it yet, so the owner can try it.

## 7. Motion, grouped so each piece can be switched off

Every animation is controlled by a flag in `SITE.motion`, all `true` by default. Use CSS transitions/animations plus `IntersectionObserver` and one `requestAnimationFrame` scroll handler. No libraries.

| Group | Flag | Behavior |
|---|---|---|
| Opening | `heroIntro` | On load the circles draw in (stroke-dashoffset), then the portrait and logo fade up over about 0.8s |
| Opening | `heroDrift` | The circle group rotates very slowly and continuously (one turn per about 120s) |
| Lookbook | `lookbookParallax` | The three stacked photos move at slightly different speeds while scrolling, so the overlap shifts |
| Lookbook | `ghostPulse` | The ghost-trail copies slowly spread and settle (looping, subtle) |
| Products | `accordion` | Rows open and close with a smooth height transition; the plus rotates into a minus |
| Products | `rowHover` | On hover or keyboard focus, the row's name shifts right about 12px and the thumbnail scales up slightly |
| Collage | `collageReveal` | Tiles fade and scale in one after another as the collage enters the screen |
| Collage | `crtRoll` | Scan lines on `crt` tiles drift slowly downward |
| Footer | `footerLogo` | The faded wordmark slides in from the left as the footer enters the screen |

Keep everything slow and understated. Nothing should flash, shake or loop quickly.

## 8. Responsive behavior

Design for 1440px wide first, then make it work down to 360px. Breakpoints at roughly 1000px and 700px. Check specifically: the hero circles stay whole; the logo never overflows horizontally; product names wrap without breaking the row (thumbnail may shrink to 88px on phones); the collage keeps no gaps; no horizontal scrollbar at any width.

## 9. Class requirements

This is a final project for a university web programming course (IDSC 3102), so:

- Keep the code readable for a student: clear names, short comments explaining each section of `script.js` and each effect in `style.css`.
- Write `README.md` with: how to open the site, how to swap a photo, how to add or edit a product, how to change an effect, how to turn animations on or off, and how to publish it for free (Netlify drag-and-drop and GitHub Pages).
- Create `ai_log/Peller_AI_Log.md` and record this prompt (summarized, not pasted in full), what you built, anything that did not work on the first try and how you fixed it, and any decisions you made that this spec did not cover.

## 10. When you finish

1. Open `index.html` in a browser and check every section against this spec at 1440px and at 390px wide.
2. Confirm there are no console errors and that it works from `file://`.
3. Tab through the page with the keyboard: every link and product row must be reachable and visibly focused.
4. Tell me what you built, anything you could not match exactly, and anything in the spec you had to interpret.
