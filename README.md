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
content.js        ALL editable text, photos, products, sizes, prices, measurements and settings
script.js         builds the page from content.js; runs the accordion, custom-fit orders, the (switched-off) cart and motion
admin.html        the owner's orders page (with admin.js and admin.css)
order-sheet/      Code.gs, the Google Sheet script that stores orders
images/           photos and the logo
ai_log/           AI use log for IDSC 3102 (.md and .docx)
CLAUDE_CODE_PROMPT.md   the build prompt the site was first built from
```

## For the instructor: run the demo in two minutes

The demo capability is **custom-fit ordering**: a shopper orders a jacket
made to their measurements, and the owner sees the order on an admin page.

1. Use the live site, or get the code (below) and open `index.html` by
   double-clicking it in **Chrome**. No install or server is needed.
   (Opened from the folder, the order → admin step was tested in Chrome
   only. Safari and Firefox may keep each local file's storage apart, so
   use the live site or a local server in those.)
2. Click anywhere to enter, go to **Jackets**, and click **Custom fit** on
   any jacket.
3. Type measurements (e.g. chest 40, shoulders 18, sleeve 25, back length
   27), a name, and press **Submit order**. You get an order number, and the
   order is copied (Instagram may open in a new tab; close it).
4. In the **same browser**, open `admin.html` (same folder, or
   `.../peller-site/admin.html` on the live site). The order is listed;
   click it to see the measurements, change its status, or export a CSV.

The site runs in **demo mode** until a Google Sheet is connected, so the
admin page shows only orders placed in that same browser. "Orders and the
admin page" below explains the full setup. All AI use is documented in
`ai_log/` (`Peller_AI_Log.md`, with a Word copy).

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

## The shop (custom fit only)

Peller only sells jackets made to the shopper's measurements, so there are
no standard sizes and no cart. Each jacket has one button, **Custom fit**. It
opens a panel where the shopper orders that jacket made to their own
measurements:

1. They enter their body measurements in inches or cm. Switching units
   converts anything already typed. The default boxes are chest, shoulders,
   sleeve, back length and an optional waist, each with a line on how to
   measure.
2. They pick a fit (Slim, Regular or Relaxed), add any notes, and give their
   name (email is optional).
3. **Submit order** checks every box (empty, not a number, or outside a
   sensible range) and points to anything that needs fixing. If all is well
   it gives the order a number like `PLR-7K2QX`, writes the order as a
   message (jacket, price, fit, every measurement with its unit, notes,
   name), copies it and opens Peller's Instagram. The message also shows in
   the panel with **Copy order** and **Open Instagram** buttons, plus
   **Change something** to go back and edit.

- **Where orders go:** see "Orders and the admin page" below. Until
  Peller's Google Sheet is connected the site runs in demo mode: the order
  is copied and Instagram opens, so the shopper pastes it into a message to
  Peller. Once connected, **Submit order** sends it straight to the sheet,
  email becomes required (so Peller can reply), and the shopper sees "Peller
  has your order". There is no card payment on the site either way.
- **Change the measurements:** `shop.measurements` in `content.js`. Each one
  has a `label`, a `help` line, a `min`/`max` range in inches and, if it can
  be left empty, `optional: true`. A product can ask for different
  measurements with its own `measurements: [...]` list.
- **Remembering measurements:** if the shopper ticks **Remember my
  measurements on this device**, the measurements and fit are saved in their
  browser (localStorage) and filled in next time, on any jacket. **Clear
  them** deletes them. In demo mode a copy of each order (including name
  and email) is also kept in that browser so the admin page can show it.
- **Prices:** each product in `content.js` has a `price` (a plain number,
  no $). The current prices ($9–$14) are **low placeholders for the class
  demo**, not Peller's real prices; replace them before real use. Delete a
  product's `price` to hide it.
- **The old cart is switched off, not deleted.** To bring back standard
  sizes and the cart, set `cart: true` and `sizes: ["S", "M", "L", "XL"]` in
  `shop` in `content.js`. Each jacket then gets size buttons and **Add to
  cart** again, the top bar gets a **Cart** link, and **Custom fit** becomes
  a second, outlined button. `customFit: false` in `shop` (or on one
  product) hides the Custom fit button.
- **Phones:** "Lookbook" is hidden in the top bar on phones; the opening
  screen's "Scroll" link goes to the same place.

## Orders and the admin page

The owner sees every order at **`admin.html`** (for example
`https://bentleylujero.github.io/peller-site/admin.html`). It isn't linked
from the shop and asks search engines not to list it. It shows:

- every order, newest first: order number, jacket, customer, date, status;
- click an order for its fit and measurements (with units), notes, price
  shown, and the customer's email (click to email them);
- a **Status** menu per order: New, In progress, Done, Cancelled;
- filter buttons with a count for each status, a search box (name, order
  number, jacket, email, notes), **Refresh**, and **Export CSV** (one column
  per measurement, opens in Excel or Google Sheets).

### Demo mode (now)

`shop.ordersUrl` in `content.js` is empty, so there is nowhere central for
orders to go. The site keeps a copy of each order in the browser it was
placed in, and the admin page shows **only the orders placed in that same
browser**. That's enough for testing and the class demo (place an order,
then open `admin.html` in the same browser; another tab updates by
itself), but the real owner would see nothing from real shoppers.
**Delete demo orders** clears them.

### Connect the order sheet (for real orders)

A static site can't store orders by itself, so they go to a Google Sheet in
Peller's Google account through a small script, `order-sheet/Code.gs`. It's
free and needs no server. Once, in Peller's Google account:

1. Create a Google Sheet, e.g. "Peller orders".
2. **Extensions → Apps Script.** Delete what's there, paste in all of
   `order-sheet/Code.gs`, and save.
3. **Project Settings** (gear) → **Script properties** → **Add script
   property**: name `ADMIN_KEY`, value a long password only the owner knows
   (16+ characters). The admin page asks for it.
4. **Deploy → New deployment**, type **Web app**, *Execute as:* **Me**,
   *Who has access:* **Anyone**. Deploy, allow access, and copy the
   **Web app URL**.
5. Paste that URL into `content.js` as `ordersUrl: "https://script.google.com/…/exec"`
   and publish the site again.

From then on each order is a new row on the sheet's **Orders** tab (the
owner can also work straight in the sheet), and `admin.html` asks for the
admin key, keeps it only until the tab is closed, and lists everything.
After editing `Code.gs` later, use **Deploy → Manage deployments → edit →
New version** so the URL stays the same.

**Security notes:** anyone can *send* an order (shoppers don't sign in), so
spam orders are possible; only someone with the admin key can *read* orders
or change them. The key is checked by Google, not stored in the site's
code. Use a long key and don't share it. Shopper text that starts with `=`,
`+`, `-` or `@` is stored as plain text so it can't run as a spreadsheet
formula, and the CSV export does the same for Excel.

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
| `cartPanel` | The cart and custom-fit panels slide in from the right |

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
  follow-up prompts: the full-screen opening photo, the add-to-cart shop,
  the splash with the floating 3D logo (picked from quick mockups first),
  and custom-fit ordering with the admin orders page and Google Sheet script
  (which replaced the sizes and cart).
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
- **Custom fit (added 9 December 2026):** checked in Claude Code's preview
  browser (Chromium) at 1024 wide and at 375 × 812: the button shows on all
  six jackets; an empty form flags every required box and focuses the first;
  letters, out-of-range numbers and a bad email are caught; "40,5" is
  accepted; inches ↔ cm converts the typed values; submitting shows the
  order number and the full message, copies it and opens Instagram; Copy
  order, Change something and Esc work; reopening on another jacket keeps
  the measurements and clears the notes; saved measurements come back after
  a reload and Clear them removes them; the cart still adds and builds its
  message; no console errors and no sideways scrolling. Safari, Firefox,
  Lighthouse and axe-core were not run on this change.
- **Custom fit only (same day):** with the cart switched off, the page shows
  no size buttons, no Add to cart and no Cart link; every jacket's only
  button is Custom fit, and an order still submits. No console errors.

## Notes

- If you build with Claude Code, it may create a `.claude/` folder with its
  preview settings. That folder is not part of the website and is left out of
  the repo.
- `images/portrait-cap.jpg` is the second lookbook photo, so it does not
  repeat the opening photo (`look-cap-bomber.jpg`) right below it.
