# Peller — one-page site

A one-page website and shop for Peller, an independent clothing brand, built
with plain HTML, CSS and JavaScript. There is no build step and nothing to
install.

**Team:** Kardin Le, Bentley Lujero, Talay Sartell. Final group project for
IDSC 3102 Intermediate Programming, University of Minnesota, Fall 2026.

- **Live site:** <https://bentleylujero.github.io/peller-site/>
- **Code:** <https://github.com/bentleylujero/peller-site>

```
index.html        the page structure
style.css         all styling, photo effects and animations
content.js        ALL editable text, photos, products, sizes, prices and settings
script.js         builds the page from content.js; runs the accordion, the cart and motion
images/           photos and the logo
ai_log/           AI use log for IDSC 3102 (.md and .docx)
CLAUDE_CODE_PROMPT.md   the build prompt the site was first built from
```

## Get the code

Either:

- **Download:** open <https://github.com/bentleylujero/peller-site>, click
  the green **Code** button, then **Download ZIP**, and unzip it; or
- **Clone with git:** `git clone https://github.com/bentleylujero/peller-site.git`

## Open the site

Double-click `index.html`. It opens in your browser and works straight from
the folder (no server needed). The only thing that needs the internet is the
fonts from Google Fonts; offline, the page falls back to system fonts.

To run it from a local server instead (optional), open a terminal in this
folder and run `python3 -m http.server 8000`, then go to
<http://localhost:8000>.

## The splash (first screen)

The site opens on a splash: the opening photo with the Peller logo floating
inside a thin blue 3D box. Clicking anywhere, scrolling, swiping up or
pressing Enter fades the splash away and shows the site underneath, on the
same photo.

- **Turn it off:** set `splash: false` in `content.js`. The site then opens
  straight onto the photo.
- **Shared links skip it:** a link to a section, like `.../#jackets`, goes
  straight there with no splash.
- **How the box is made:** it is not an image or a 3D model. It is four flat
  `<div>`s with blue borders, turned in 3D with CSS transforms (`script.js`
  section 4, `style.css` section 14). The logo inside uses "difference"
  blending like the top bar, so it stays readable over the dark jacket and
  the light wall.
- **Motion:** `splashFloat` in `content.js` makes the box bob, sway and lean
  toward the pointer. With it off, or with "reduce motion" on, the box sits
  still at a slight angle.

## The shop (add to cart)

Each jacket's panel has size buttons and an **Add to cart** button. The
**Cart** link in the top bar shows how many items are in the cart and opens
the cart panel, where shoppers can change quantities (− / +, up to 10 of one
item), remove items, and send the order.

- **How orders reach Peller:** Peller takes orders on Instagram, so
  **Send order request** writes the order as a message (each jacket, size and
  quantity, plus the subtotal when prices are set), copies it, and opens
  Peller's Instagram so the shopper can paste it into a message. The message
  also appears in the cart so it can be copied by hand. There is no card
  payment on the site.
- **The cart is saved in the shopper's browser** (localStorage), so it is
  still there after a reload. Nothing is sent anywhere until they send the
  order themselves.
- **Prices:** each product in `content.js` has a `price` (a plain number,
  no $). The current prices ($9–$14) are **low placeholders for the class
  demo**, not Peller's real prices; replace them before real use. The price
  shows on the product, in the cart, and as a subtotal. Delete a product's
  `price` and the cart says prices are confirmed by Peller instead.
- **Sizes:** `shop.sizes` in `content.js` sets the size buttons for every
  jacket (now S, M, L, XL). A product can have its own list, e.g.
  `sizes: ["M", "L"]`, or `sizes: []` for none. A size must be picked before
  adding to the cart.
- **Phones:** the top bar has no room for five links, so "Lookbook" is hidden
  on phones; the opening screen's "Scroll" link goes to the same place.

## Edit the text

All text is in `content.js`: the founding year (`established`, shown as
"Est. 2022"), the `about` paragraph, the Instagram handle and link, and each
product's name and description. The copy comes from Peller's founder.

The one exception is the short description in the `<head>` of `index.html`
(`<meta name="description">` and `og:description`). Search engines and link
previews in Instagram or iMessage read it without running JavaScript, so it
cannot come from `content.js`. Update it by hand if the About text changes.

## Swap a photo

1. Put the new photo in the `images` folder. Any size or shape works; the
   page crops it to fit.
2. In `content.js`, find the entry using the old photo and change its
   `image` to the new file name, e.g. `"images/new-look.jpg"`.
3. Update the `alt` text so it describes the new photo (screen readers read it).
4. If the important part of the photo gets cropped, change `focus`. It is
   `"left% top%"`: `"50% 20%"` keeps the centre-top in view, `"30% 60%"`
   keeps a point a bit left of centre and below the middle.

File names on a web server are case-sensitive: `Photo.JPG` and `photo.jpg`
are different files.

## Add or edit a product

In `content.js`, each product looks like this:

```js
{ name: "Chore jacket", image: "images/jacket-chore.jpg",
  alt: "Washed black chore jacket, laid flat",
  description: "One or two sentences about this jacket." },
```

- **Edit:** change any of the four values.
- **Add:** copy a whole block, paste it after the last one, and change the
  values. Keep a comma between blocks. The new row appears automatically.
- **Remove:** delete the whole block (and its trailing comma).
- **Reorder:** move blocks up or down. The first product starts open.

Product photos look best on a plain white background, like the current ones.

## Change a photo effect

Every photo in `hero`, `lookbook` and `collage` has an `effect`. Change the
word to any of these:

| Effect | Look |
|---|---|
| `plain` | Black and white |
| `film` | Warm black and white, grain, dark corners, orange light leak |
| `negative` | Inverted, like a film negative |
| `photocopy` | Very high contrast with coarse grain |
| `ghost` | Faded copies trail to the right of the photo |
| `crt` | Black and white with thick TV scan lines |

Collage tiles also have `zoom` (how close the crop is, `1` = no zoom) and
`cols`/`rows` (where the tile sits on the 12 × 6 grid). The lookbook always
uses the first three photos in its list.

## Turn animations on or off

At the bottom of `content.js` is `motion`. Set any switch to `false` to turn
that animation off completely:

| Switch | What it does |
|---|---|
| `heroIntro` | The opening photo fades in, then the splash box fades up |
| `splashFloat` | The splash box bobs, sways slowly and leans toward the pointer |
| `lookbookParallax` | The three lookbook photos move at different speeds when scrolling |
| `ghostPulse` | Ghost-effect copies slowly spread and settle |
| `accordion` | Product rows slide open and closed; + turns into − |
| `rowHover` | Product name slides right and thumbnail grows on hover/focus |
| `collageReveal` | Collage tiles fade in one after another |
| `crtRoll` | Scan lines on `crt` photos drift downward |
| `footerLogo` | The faded footer wordmark slides in from the left |
| `cartPanel` | The cart panel slides in from the right |

Visitors whose device is set to "reduce motion" never see any of these,
whatever the switches say.

## Publish it for free

### Netlify (drag and drop, about a minute)

1. Go to <https://app.netlify.com/drop> and sign in (free account).
2. Drag the whole `Peller_Site` folder onto the page.
3. Netlify gives you a live link like `https://something.netlify.app`.
   You can rename it under **Site configuration → Change site name**.
4. To update later, open the site in Netlify, go to **Deploys**, and drag
   the folder in again.

### GitHub Pages

1. Create a new public repository on GitHub, e.g. `peller-site`.
2. Upload the contents of this folder (`index.html`, `style.css`,
   `content.js`, `script.js`, `images/`) to the repository's main branch.
   `index.html` must be at the top level, not inside another folder.
3. In the repository, open **Settings → Pages**. Under **Build and
   deployment**, choose **Deploy from a branch**, pick `main` and `/ (root)`,
   then **Save**.
4. After a minute or two the site is live at
   `https://YOUR-USERNAME.github.io/peller-site/`.
5. To update, upload the changed files again; Pages redeploys on its own.

## How it was built with AI

- Kardin supplied the logo, product and model photos, the brand copy and a
  style reference. The group designed the page with Claude and wrote the
  design up as a build prompt, `CLAUDE_CODE_PROMPT.md`.
- Claude Code built the site from that prompt, then made later changes from
  follow-up prompts: the full-screen opening photo, the add-to-cart shop, and
  the splash with the floating 3D logo (picked from quick mockups first).
- Every prompt, what worked, what didn't and how it was fixed is in
  `ai_log/Peller_AI_Log.docx` (the same log is in `Peller_AI_Log.md`).
- To re-run the build: open this folder in Claude Code and give it
  `CLAUDE_CODE_PROMPT.md`, then the follow-up prompts in the log, in order.

## How we tested

Tested 2 December 2026:

- **Browsers:** Chromium (through Playwright) at 1440, 1280, 768 and 390
  pixels wide, plus 700, 430 and 360 for the top bar: no console errors, all
  25 images load, no sideways scrolling, nav links and the jacket rows work
  with a mouse and with the keyboard, and animations stop when the device
  asks for reduced motion. Safari and Firefox were not tested yet; check
  them by hand before the demo.
- **Cart:** 37 automated checks: a size is required, adding, quantities,
  removing, the empty cart, the cart surviving a reload, the order message,
  closing with Esc or by clicking outside, keyboard-only use, screen-reader
  announcements, and phone widths. Prices and the subtotal were tested on a
  copy with sample prices.
- **Google Lighthouse** (version 12.8):
  - Live site before the cart: mobile 99 Performance / 100 Accessibility /
    100 Best Practices / 100 SEO, desktop 100 / 100 / 100 / 100.
  - With the cart and prices, on a local copy: mobile and desktop both
    99 / 100 / 96 / 100. The 4 Best Practices points were lost only because
    the test machine couldn't reach Google Fonts, which logs a console error.
  - To re-check the live site: Chrome → DevTools → Lighthouse → Analyze page
    load.
- **Accessibility (axe-core):** 0 violations on the page and in the open
  cart.
- **These instructions:** a fresh download from GitHub opened both by
  double-clicking `index.html` and from a local server.
- **Splash (added later the same day):** checked in Claude Code's preview
  browser (Chromium) at desktop width and at 375 × 812: it covers the page
  on load, and clicking, scrolling or Enter shows the site. After entering,
  the next Tab goes to "Skip to content". Section links skip the splash, the
  box fits a phone screen, there is no sideways scrolling and no console
  errors. The cart checks, Lighthouse and axe-core were not re-run after this
  change.

## Notes

- If you build with Claude Code, it may create a `.claude/` folder with its
  preview settings. That folder is not part of the website and is left out of
  the repo.
- `images/portrait-cap.jpg` is the second lookbook photo, so it does not
  repeat the opening photo (`look-cap-bomber.jpg`) right below it.
