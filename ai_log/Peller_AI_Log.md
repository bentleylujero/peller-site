# Peller site: AI use log

**Course:** IDSC 3102 — Intermediate Programming (final project)
**Date:** 22 November 2026
**Tool:** Claude Code (model: Claude Opus 5.5) in the Claude desktop app, run inside the `Peller_Site` folder.

## 1. The prompt (summary)

I gave Claude Code a written build spec (`CLAUDE_CODE_PROMPT.md`) for a one-page site for Peller, a small outerwear brand. In short, it asked for:

- **Constraints:** plain HTML, CSS and JavaScript only; no frameworks, build step, npm or CDN scripts; one Google Fonts stylesheet as the only outside request; must work by double-clicking `index.html` (`file://`), so no `fetch()` and no ES modules.
- **One content file:** every piece of text, photo, product and setting in `content.js` as `window.SITE`, with `script.js` building the page from it.
- **Fixed design:** design tokens (colours, fonts), and seven parts top to bottom: a blue screen frame, a sticky top bar using `mix-blend-mode: difference`, an opening with line art, a negative portrait and a giant logo, a three-photo overlapping lookbook, a white product band with a one-open-at-a-time accordion, a gap-free 12-column collage of zoomed crops, a right-aligned About box, and a footer with a faded wordmark.
- **Reusable photo effects** as CSS classes (`plain`, `film`, `negative`, `photocopy`, `ghost`, `crt`) with exact filter recipes and one shared SVG grain filter.
- **Nine motion pieces**, each behind an on/off flag, all disabled for `prefers-reduced-motion`.
- **Responsive** from 1440px down to 360px, accessible (semantic HTML, alt text, visible focus, 4.5:1 contrast, 44px targets).
- A README and this log. No invented slogans or copy; `[bracket]` placeholders kept as written.

## 2. What was built

| File | Contents |
|---|---|
| `index.html` | Page structure. The logo SVG path is defined once as a `<symbol>` and reused in the top bar, opening and footer. Also holds the shared `#grain` SVG filter. |
| `style.css` | Tokens, base styles, the six photo effects, each section's layout, all motion (each block switched on by a class), and the reduced-motion override. Commented by section. |
| `content.js` | `window.SITE` with all text, photos, products, collage tiles and motion flags, plus a plain-language "how to edit" comment at the top. |
| `script.js` | Sets motion classes on `<html>`, fills text, builds the hero photo, lookbook, product accordion and collage, and runs the parallax (one `requestAnimationFrame` scroll handler) and the reveal animations (`IntersectionObserver`). |
| `README.md` | How to open, fill placeholders, swap photos, add products, change effects, toggle animations, and publish on Netlify or GitHub Pages. |
| `.claude/launch.json` | Only for previewing with a local server inside Claude Code. Not part of the site. |

## 3. What did not work the first time, and the fixes

1. **The preview pane would not run the page from `file://`.** Claude Code's built-in browser only showed a static snapshot of the file, without the CSS or JavaScript. *Fix:* the visual checks were done through a local Python server (`python3 -m http.server`). The `file://` requirement was then checked separately by opening `index.html` directly in headless Google Chrome: the page built all 6 products, 3 lookbook photos and 6 collage tiles, and logged no console errors.
2. **Footer labels lost their spaces.** "© 2026 Peller" showed as "©2026PELLER", and the Instagram link showed an extra gap ("@ pellerpellerpeller"). The labels had been made `display: flex` (to reach the 44px touch-target height), and flex layouts throw away the spaces between pieces of text and add their own gaps. *Fix:* links use `display: inline-block` with padding to reach 44px, and plain-text labels are no longer flex boxes.
3. **Collage tile 5 showed the wrong part of the photo.** The spec says this tile should show the jacket sleeve. With the given focus point (`28% 52%`) it mostly showed the chest and collar. *Fix:* the focus point was nudged to `22% 62%`, which centres the crop on the sleeve. Its alt text was updated to match.
4. **The logo file carried extra data.** `peller-logo.svg` contains about 8 KB of embedded content-credential (C2PA) metadata. *Fix:* only the `<path>` was copied into the page, inside a reusable `<symbol>`, so it is not repeated three times.

## 4. Decisions the spec did not cover

**Opening**
- The line-art SVG's `viewBox` is the square around the largest circle, with `preserveAspectRatio="xMidYMid meet"`. That means the drawing shrinks until all three circles fit the section, while the ellipse and the two lines are allowed to spill past it and are cut off by the section edge.
- Because shrinking the drawing also thins its lines, the stroke width goes up slightly at the 1000px and 700px breakpoints so the lines stay about 1px on screen.
- `heroDrift` rotates the circles **and the ellipse** together. Concentric circles on their own look the same at every angle, so rotating only them would show no movement. The two straight lines stay still as a fixed reference.
- The portrait's width is also limited by the screen height, so on short laptop screens it never runs into the "Scroll" and "Est." labels.
- The top bar is `position: sticky` with a negative bottom margin, so the opening section starts underneath it at the very top of the page.

**Lookbook**
- The 1440px layout scales with the window using a "reference pixel" (`--u = 100vw / 1440`), so the overlap looks the same at any width above 700px.
- On phones, each photo uses a 3:4 frame. The parallax is reduced to 30% strength on phones so the 60px overlaps never open into gaps.
- Parallax speeds are `0.05`, `0.1` and `-0.06`. The front photo moves the opposite way, so it always stays cut off at the bottom edge as the spec requires.

**Products**
- Product photos stay in colour (the raw denim is described as indigo). The black-and-white rule applies to photos in effect frames only.
- Each row button sits inside an `<h3>`, and the page has visually hidden `<h2>` headings for Lookbook, Jackets and Gallery, so screen-reader users can jump between sections. Nothing extra appears on screen.
- The row button's accessible name is just the product name (`aria-labelledby`). The thumbnail still has its alt text from `content.js`.
- "Contact about this piece" has a hidden suffix for screen readers naming the product and saying it opens a new tab.
- The accordion animates with `grid-template-rows: 0fr → 1fr`, so the panel height is never measured in JavaScript. Closed panels use `visibility: hidden`, so their links are skipped by the Tab key.

**Collage**
- The spec gave no phone sizes per tile, so each tile has a `phone: [columns, rows]` setting in `content.js` that fills the 6-column phone grid with no gaps.
- Rows are 150px tall above 1000px, 120px tall up to 1000px, and 110px tall on phones.
- I wrote alt text for the six tiles, because the spec gave none.

**Effects and motion**
- The `photocopy` effect's "coarse grain" reuses the one shared grain filter. The noise layer is drawn at half size and scaled up 2×.
- If a browser cannot run the SVG grain filter, the grain layer falls back to flat 50% grey. In `overlay` blend mode that changes nothing, so the photo still looks correct.
- The ghost copies are decorative duplicates of the main photo, so they have empty alt text and `aria-hidden="true"`.
- When `ghostPulse` is on, the copies spread to 1.8× their offsets over 6 seconds and then settle back.
- A motion flag missing from `content.js` counts as on, matching "all true by default". If the visitor's device asks for reduced motion, no motion classes are added, and a CSS override also stops every animation and transition, including smooth scrolling.

**General**
- I added a "Skip to content" link that only appears when you reach it with the Tab key.
- I added an empty favicon so browsers do not request a missing `favicon.ico`.
- On phones narrower than about 400px, the footer's "Top ↑" wraps onto its own line, still right-aligned. The three labels do not fit on one line at 11px.
- On phones, the About box's padding is reduced to 28px × 24px. Its text drops from 26px to 22px once the real About copy is in (see section 6).

## 5. How it was checked

- Viewed every section at 1440 × 900 and 390 × 844, plus spot checks at 1000px and 360px. There was no horizontal scrollbar at any of these widths.
- Opened from `file://` in headless Chrome: the page built correctly with no console errors. With reduced motion forced on, no motion classes were added.
- Tabbed through the whole page: skip link, logo, four nav links, "Scroll", the open row's contact button, all six product rows, Instagram and "Top". Each one showed a visible focus outline: light on dark areas, blue on the white band.
- Clicked through the accordion: one row opens at a time, clicking the open row closes it, and closed panels are hidden from the keyboard.
- Tested a copy of the site with a seventh product added and one photo switched to `photocopy`. Both worked without any code changes.

## 6. Second session: the founder's content

**Prompt (summary):** I asked how to turn the site into a finished product and pasted the founder's (Kardin's) replies:
- the brand description;
- the founding year (2022);
- a name and one-line description for each of the six jackets;
- a note that the old "PELLER" text logo on a hoodie was set in Impact, and that we could use Impact on the site if we wanted;
- a note that there are no more on-body photos for now, so the current photos stay as placeholders.

**What changed**
- `content.js`: the `[Year]`, About and six product placeholders were replaced with Kardin's text, word for word. The products now use his names and are listed in his order: Bomber Jacket, Harrington Jacket, Chore Jacket, Blue Denim Jacket, Black Denim Jacket, Shell Windbreaker.
- **Alt text** was updated to match the founder's product details: reversible nylon bomber, wool Harrington, cotton chore jacket, ripstop shell windbreaker. The hood lookbook photo and its collage crop now say "shell windbreaker", because the product shot shows it is the same jacket.
- `index.html`: I added a meta description and Open Graph title and description, using the first sentence of the About text. Link previews don't run JavaScript, so this short text has to sit in the HTML. The README explains this one exception to "all text lives in content.js".
- **Photos:** none changed. None of the photos on the site show the old Impact logo; the cap in `portrait-cap.jpg` already has the real wordmark.

**What did not work the first time, and the fix**
- At 360px wide, "SHELL WINDBREAKER" broke in the middle of a word ("WINDBREAKE / R"). "WINDBREAKER" is 189px wide at the spec's 36px minimum, and the name column is only 186px wide on a 360px phone. *Fix:* on phones the name size is `min(36px, 9.6vw)`. That is still 36px from about 375px wide upward, and 34.6px at 360px, where the word fits on one line.
- While re-checking, the preview browser kept showing the old `style.css` from its cache. Reloading the page fixed it; this does not affect visitors.

**Decisions**
- **Font:** I kept Oswald for the display type rather than switching to Impact. The design uses Oswald's light weights, while Impact is a single heavy weight. Impact is also the font Kardin moved away from when he made his own logo. Oswald is from the same family of condensed sans-serifs, so the feel is close.
- **About text size:** the full About text is about 60 words, which made 14 lines at 26px on a phone. On phones it is now 22px; on larger screens it stays at 26px as specified.

**Checked:** headless Chrome from `file://` (six products built, Bomber Jacket open first, "Est. 2022", no placeholders left, no console messages); product names at 360px and 1440px; the About box at 390px and 1440px.

## 7. Third session: full-screen opening photo

**Prompt (summary):** I shared the founder's (Kardin's) feedback on the live site, seen on a phone. He liked the layout but preferred the photos in plain black and white with no filter. He also said the opening photo could fill the whole page. I asked for the opening photo to be plain black and white, and for the inverted (negative) look to stay on the other photos that use it.

**What changed**
- `content.js`: the opening photo's effect went from `negative` to `plain`. Its alt text no longer says "photo negative". `focus` is now `50% 12%`, so wide screens keep the cap in view. The collage tile that uses `negative` is unchanged.
- `index.html`: the photo slot (`.hero__media`) moved out of the small centred box. It is now the first thing in the opening section, behind the line art and the logo. The wrapper that only existed to centre the logo on the small photo was removed.
- `style.css`: the photo fills the whole opening screen, edge to edge. The line art and the "difference" logo now sit on top of the photo. The logo shows white over the dark jacket and inverts over lighter areas.
- **Motion:** the photo now fades in without sliding, because a full-screen photo that slides up would show a gap at the bottom. The circles draw over it and the logo still fades up last. The README's `heroIntro` line was updated.

**What did not work the first time, and the fix**
- Over the photo's mid-grey backdrop, the top bar and the "Scroll ↓" / "Est. 2022" labels were hard to read. Their grey was almost the same as the backdrop. *Fix:* soft dark fades along only the top 150px and bottom 180px of the photo, plus brighter labels on the opening screen. The middle of the photo is untouched.

**Decisions**
- On wide screens the portrait photo is cropped to a band from the cap to the chest. The photo is only 920px wide, so it is enlarged on a 1440px screen and looks a little soft. A larger or landscape photo would fix this.
- The second lookbook photo was the same shot as the opening photo, which was less obvious when the opening photo was a negative. I swapped it for `portrait-cap.jpg`, the close portrait in the Peller cap that had not been used yet. It stays `plain`, with `focus` at `45% 50%` so the cap and face stay in the taller frame.

**Checked:** 375 × 812 and 1440 × 900 in the preview browser. The opening photo uses only `grayscale(1)`, with no grain layer. No console messages and no horizontal scrollbar.


---

## Session: Verification run (2 December 2026)

**Who and which tool:** Bentley ran Claude Code on his laptop, from a verification prompt Claude wrote in the group's Claude Project chat.

**Prompt (summary):** Test the whole site and check it against the Deliver rubric and our Prelims, without changing any project files, and write a report with evidence for every result.

**What changed:** Nothing in the site. Claude Code wrote `Peller_Verification/VERIFICATION_REPORT.md` (outside this folder) with screenshots, Lighthouse reports and a test zip.

**Results:** The site passed every test: no console errors at four screen sizes, all 25 images load, the jacket rows work by mouse and keyboard, and the live site matches the repo. Lighthouse on the live site scored mobile 99/100/100/100 and desktop 100/100/100/100 (Performance, Accessibility, Best Practices, SEO). axe-core found 0 accessibility violations. What it flagged: no slide deck or demo video yet, the README wasn't a full replication guide, the build prompt wasn't in the repo, this log needed a Word copy, and there was no add-to-cart.

**What did not work the first time, and the fix:** Canvas needed a sign-in, so it couldn't check what had been submitted. That stays a manual check.

---

## Session: Add to cart, README and Word copy of this log (2 December 2026)

**Who and which tool:** Bentley asked Claude, in the group's Claude Project chat with access to the project folder, to fix what the verification run found that didn't need the group: add an add-to-cart, finish the README, and make a .docx copy of this log.

**Prompt (summary):** "Have it so you can add to cart on items, and satisfy anything that can be done without me: the README and a .docx AI log."

**What changed:**
- `index.html`: a Cart button in the top bar, a cart panel (an HTML `<dialog>`), and a hidden live region that announces cart changes to screen readers.
- `script.js`: new section 9, Cart. Each jacket panel now has size buttons and an Add to cart button. The cart is saved in localStorage, so it survives a reload. In the cart panel, shoppers can change quantities (− / +, up to 10), remove items, and press "Send order request". Peller sells on Instagram, so that button writes the order as a message, copies it, and opens Peller's Instagram. Prices and a subtotal appear only when a product has a `price` in content.js.
- `content.js`: a `shop` block (sizes S, M, L, XL and the currency sign) and a `cartPanel` animation switch.
- `style.css`: styles for the size buttons, Add to cart, the cart panel and its slide-in.
- `README.md`: team and course, live site and repo links, a "Get the code" step, an optional local server, how the shop works, how it was built with AI, and how we tested it. The out-of-date `.claude` note was fixed.
- `.gitignore`: `CLAUDE_CODE_PROMPT.md` is no longer ignored, so the build prompt goes into the repo with the other AI docs.
- `ai_log/Peller_AI_Log.docx`: a Word copy of this log, made with pandoc, since the labs used .docx logs.

**Decisions:**
- No prices were invented: the cart works without them and says Peller confirms prices. Adding `price: 180,` to a product turns prices and the subtotal on.
- The sizes S–XL are a starting point. Kardin should confirm which sizes each jacket comes in.
- There's no card checkout. Orders go to Peller's Instagram, which is how the brand sells now.

**What did not work the first time, and the fix:**
- With a fifth item in the top bar, the nav wrapped onto two lines on phones (measured with the real Inter Tight font: about 24 px spare, and the cart button needs about 50). Fix: on phones only, the "Lookbook" link is hidden; the opening screen's "Scroll" link goes to the same section. Desktop still shows all five.
- In the first test script, clicking size "L" also matched "XL". The fix was to the test (exact text match), not the site.
- Lighthouse couldn't be run from Claude's test environment, so the README gives the earlier live-site scores and says to re-run Lighthouse after publishing.

**How it was checked:** Playwright (Chromium) ran 37 cart checks, all passing:
- adding with and without a size, quantities, removing, and the empty cart;
- the cart surviving a reload, the order message, and Instagram opening;
- closing with Esc and by clicking outside, keyboard-only use, and screen-reader announcements;
- phone widths 700, 430, 390 and 360 (nav on one line, nothing off-screen), and reduced motion.

Prices and the subtotal were tested on a copy with sample prices ($180 × 2 + $145.50 = $505.50). A re-check of the whole page at 1440 and 390 wide found 0 errors, all 25 images loading, and 0 axe-core violations on the page and in the open cart.

---

## Session: Placeholder prices, publishing and a new Lighthouse run (2 December 2026)

**Who and which tool:** Bentley asked Claude, in the group's Claude Project chat, to add low placeholder prices, keep sizes S–XL, publish the site, make sure nothing sensitive was exposed, and re-run Lighthouse.

**Prompt (summary):** "Use arbitrarily low prices, add S–XL, publish, but make sure no sensitive info is exposed; re-run Lighthouse."

**What changed:**
- `content.js`: placeholder prices from $9 to $14 on the six jackets, marked as placeholders in the comments and the README. Sizes S–XL were already set for every jacket.
- `README.md`: the new Lighthouse scores.

**Privacy check before publishing:** Claude scanned every file that would be published for emails, phone numbers, keys and tokens, local file paths, private links, and grades. It also checked the photos for location data and the Word file for author details. It found nothing sensitive: the only matches were the CSS phrase "design tokens". The professor's name and the section number were taken out of the README. Commit author details were left as they already were.

**What did not work the first time, and the fix:**
- Publishing: Claude couldn't push to GitHub from its environment. Pushing from the laptop's sandbox was blocked, Claude's GitHub access had no push rights, and GitHub's web upload never finished processing, three times. Only a `.gitignore` edit made in GitHub's web editor went through, so the local copy was rebased on top of it. Bentley pushes the rest himself with `git push`.
- Lighthouse first failed because Chrome won't run as the admin user without turning its sandbox off. The fix was to run it as a normal user with the sandbox left on.

**How it was checked:**
- 37 of 37 cart checks pass with prices on: the subtotal is right and the order message lists prices.
- Lighthouse 12.8 on a local copy, mobile and desktop: 99 / 100 / 96 / 100. Best Practices lost points only because the test machine couldn't load Google Fonts.

---

## Session: Floating 3D logo splash (2 December 2026)

**Who and which tool:** Bentley used Claude Code (Claude Opus 5.5) in the Claude desktop app, inside the `Peller_Site` folder.

**Prompt (summary):** A short back-and-forth, in this order:
1. "Make a version of the logo that is like a 3D box of the Peller logo, floating. Show me some quick mockups first; don't make anything serious until I agree."
2. Try mockup E (a thin blue wireframe box with the logo inside) over the opening photo.
3. A mockup with only the photo and the floating logo in the middle, where clicking takes you into the site.
4. Remove the blue outline around the edge of the window (not the box), and once you're in the site, no big Peller logo and no crosshair.
5. "Make it real."

**Mockups first:** Claude made six quick mockups on one scratch page: an extruded wordmark, a black logo box, a cube with the word wrapped around it, a glass block, a blue wireframe box (E), and a white box. Bentley picked E. Two trial pages followed (E over the opening photo, then a splash page that clicks through to the site). None of these touched the real site files, and they were deleted once the real version was built.

**What changed:**
- `index.html`: a splash slot at the very start of the page. The blue screen frame, the circles-and-crosshair line art and the big opening logo were removed. The page's `<h1>` "Peller" stays, for screen readers only.
- `script.js`: section 4 now also builds the splash. The box is four flat `<div>`s with blue borders, turned in 3D with CSS transforms, and sized to the window. Clicking anywhere, scrolling down, swiping up or pressing Enter fades it away. While it shows, the rest of the page can't be scrolled or reached with Tab.
- `style.css`: new section 14, Splash. The screen frame, line art and big-logo styles, and their animations, were removed.
- `content.js`: a `splash: true` setting (false skips the splash), a `splashFloat` motion switch, and the `heroDrift` switch was removed because the circles it turned are gone.
- `README.md`: a section on the splash, the motion table, and how it was tested.

**Decisions:**
- **One page, not two.** The mockup was a separate splash page that loaded the site. The real version is an intro layer inside `index.html` instead, because this is a one-page site: `index.html` stays the page you double-click and the page GitHub Pages serves, and no links or README steps change. The same photo sits underneath, so entering just fades the box away and brings in the top bar.
- **"Crosshair"** was read as the whole line-art drawing (three circles, the ellipse and the two lines), so all of it was removed.
- **Two layers for one box.** The logo uses "difference" blending like the top bar, so it reads over both the dark jacket and the light wall. Blending the whole box would have inverted the blue lines too, so the box is drawn twice in two layers that move together: the logo layer blends, and the blue lines sit on top without blending.
- **Scrolling or swiping also enters.** The page can't scroll while the splash is up, so a visitor who scrolls first would otherwise think the site was stuck.
- **No outline around the screen.** The splash button covers the whole window, so its keyboard focus outline would have been a frame around the screen, the thing Bentley asked to remove. A small "Enter" label at the bottom shows focus instead.
- **Every visit, not once per session,** so the splash can be shown again in the demo just by reloading. Links to a section (like `#jackets`) skip it.
- The box's lines are 1px, to match the site's other thin lines. Over the dark jacket they are faint; they can be made thicker if the group wants.

**What did not work the first time, and the fix:**
- Claude Code's preview browser only shows a static snapshot of files outside the project folder, so it couldn't run the first mockup page from Claude's scratch folder. *Fix:* the mockups were served from the project's local preview server, from the `.claude` folder that is left out of the repo.
- After reloading from lower down the page, the splash opened 1px from the top, because the site's smooth scrolling animated the jump back up. *Fix:* the jump uses `behavior: "instant"`.
- After entering with the keyboard, the next Tab skipped "Skip to content" and landed on the top bar logo. *Fix:* the splash slot moved to the very start of `<body>`, so the skip link comes next.
- The preview browser kept serving the old `style.css` and `script.js` from its cache, as in an earlier session. Forcing a reload fixed it; visitors aren't affected.
- Some preview screenshots showed the opening photo as black while it faded in. The page itself was fine: the photo had loaded and was visible. This was the screenshot timing.

**How it was checked:** in Claude Code's preview browser (Chromium) at desktop width and at 375 × 812:
- the splash covers the page on load, the top bar and labels are hidden, and the page can't scroll or be tabbed past the splash;
- clicking, a scroll-wheel event, and Tab then Enter each enter the site; the top bar fades in and scrolling works;
- after entering, the next Tab reaches "Skip to content";
- a link to `#jackets` or `#about` opens with no splash;
- the page starts at the top even after a reload from far down;
- on a 375px phone the box stays inside the screen (24px to 350px), with no sideways scrolling;
- no console errors.

Not re-run after this change: the 37 cart checks, Lighthouse, axe-core, and Safari and Firefox.
