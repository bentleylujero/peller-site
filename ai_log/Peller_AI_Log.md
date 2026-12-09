# Peller Website: AI Use Log

**Course:** IDSC 3102, Intermediate Programming (final group project)
**Group:** Kardin Le, Bentley Lujero, Talay Sartell
**AI tools:** Claude Code (Claude Opus 5.5) and Claude in the group's Claude Project chat
**Period:** 22 November to 9 December 2026

## How we used AI

We built the Peller website with AI-assisted coding. The group decided what to build and supplied the content: Kardin, Peller's founder, provided the logo, photos, product descriptions and a style reference. The group planned the design with Claude and wrote it up as a build prompt (`CLAUDE_CODE_PROMPT.md`, in the repo). Claude Code then wrote and changed the code from our prompts. After each change we checked the result in a browser and asked for fixes where needed.

Each prompt below is a summary of what we asked, in our own words. Dates come from the project's commit history.

## Summary

| # | Date | What we asked for | Result |
|---|---|---|---|
| 1 | 22 Nov | Build the site from our written design spec | One-page site with lookbook, product list, collage and footer |
| 2 | 22–23 Nov | Replace placeholders with the founder's real content | Real brand text, product names and descriptions |
| 3 | 23 Nov | Make the opening photo full-screen black and white | Full-screen opening photo |
| 4 | 2 Dec | Test the whole site against the rubric | Report: all tests passed; listed what was still missing |
| 5 | 2 Dec | Add a shopping cart; finish the README and log | Add to cart, cart panel, full README |
| 6 | 2 Dec | Add placeholder prices and check before publishing | Prices, privacy check, new Lighthouse scores |
| 7 | 2 Dec | Design a floating 3D logo intro screen | Splash screen with a 3D wireframe logo |
| 8 | 9 Dec | Custom-fit ordering and an owner's orders page | Measurements form, admin page, Google Sheet script |

## Sessions

### 1. Building the site (22 November)

**What we asked (summary):** Build a one-page website for Peller from our design spec, `CLAUDE_CODE_PROMPT.md`. Use only HTML, CSS and JavaScript, with no frameworks or build step. Keep all text and photos in one file (`content.js`) so the group can edit content without touching code. Make it responsive, accessible, and openable by double-clicking `index.html`.

**What the AI did:** Wrote `index.html`, `style.css`, `content.js`, `script.js` and a README. The page builds itself from `content.js` and has six reusable photo effects. Each animation can be switched on or off, and all of them stop for visitors who ask their device for reduced motion.

**Problems and fixes:**
- Footer labels lost their spaces ("©2026PELLER"). This was fixed by changing how the labels were laid out.
- One collage crop showed the wrong part of the photo, so its focus point was adjusted.

**How we checked:** We viewed every section at desktop and phone sizes and clicked through the product list. We navigated the whole page with the keyboard only and opened the page from the folder in Chrome. There were no errors.

### 2. The founder's content (22–23 November)

**What we asked (summary):** Replace the placeholder text with Kardin's brand description, founding year and product details, and advise on whether to use the Impact font from an older logo.

**What the AI did:** Added the real text word for word and updated the photos' alt text to match the products. Added a short description for search engines and link previews.

**Decision:** We kept the original display font instead of Impact. Its lighter weights suit the design better, and Impact was the font Kardin had moved away from.

**Problem and fix:** "Windbreaker" broke mid-word on small phones. The product names were made slightly smaller on the narrowest screens.

### 3. Full-screen opening photo (23 November)

**What we asked (summary):** Kardin saw the live site on a phone. He liked the layout, preferred plain black-and-white photos, and suggested the opening photo fill the screen. We asked for a full-screen, plain black-and-white opening photo, keeping the inverted look on the other photos that used it.

**What the AI did:** Made the opening photo full-screen and plain black and white, and swapped a repeated lookbook photo for an unused one.

**Problem and fix:** The menu was hard to read over the photo. Soft dark fades at the top and bottom of the photo fixed it.

### 4. Testing against the rubric (2 December)

**What we asked (summary):** Test the whole site and check it against the course rubric and our preliminary analysis, without changing any files, and report the evidence.

**What the AI did:** Ran browser tests at four screen sizes, plus Lighthouse and an accessibility scan.

**Result:**
- No errors, and all 25 images loaded.
- Lighthouse scored 99–100 on the live site.
- The accessibility scan found 0 problems.
- It listed what was still missing: the slides and video, a fuller README, the build prompt in the repo, a Word copy of this log, and a shopping cart.

### 5. Shopping cart and README (2 December)

**What we asked (summary):** Add an add-to-cart feature and finish the items from session 4 that didn't need the group: the README and a Word copy of this log.

**What the AI did:**
- Added size buttons, Add to cart and a slide-in cart that survives a page reload.
- Orders were sent as a message to Peller's Instagram, because that is how Peller sells.
- Expanded the README and made the Word copy.

**Problem and fix:** With a Cart link added, the phone menu wrapped onto two lines. The Lookbook link is now hidden on phones only.

**How we checked:** 37 automated cart tests all passed, and the accessibility scan found 0 problems.

### 6. Prices and publishing (2 December)

**What we asked (summary):** Add low placeholder prices for the demo, keep sizes S to XL, check that nothing private would be published, and re-run Lighthouse.

**What the AI did:** Added prices from $9 to $14, clearly marked as placeholders. It scanned every file for private information before publishing and found none.

**Problem and fix:** The AI couldn't push to GitHub from its environment, so Bentley pushed the changes.

**How we checked:** The cart tests still passed, and Lighthouse scored 96–100.

### 7. Floating logo intro screen (2 December)

**What we asked (summary):** Show quick mockups of the Peller logo as a floating 3D box before building anything. After we picked one, we asked for the intro screen to be built, with the old frame, big logo and line art removed.

**What the AI did:**
- Built an intro screen that shows the Peller logo inside a thin blue 3D wireframe box, made with CSS only.
- Clicking, scrolling or pressing Enter fades it away and shows the site.
- Links to a section skip the intro.

**Problem and fix:** After entering with the keyboard, the "Skip to content" link was skipped. The intro was moved so the link comes next.

**How we checked:** We tested it at desktop and phone sizes, with the mouse, scroll wheel and keyboard. There were no errors.

### 8. Custom-fit orders and the orders page (9 December)

**What we asked (summary), in order:**
1. Let shoppers enter their body measurements for a specific jacket and submit an order.
2. Make custom fit the only way to order, with no standard sizes.
3. Can Peller's owner see the orders that come in? The AI explained that a static website can't store orders, and suggested a Google Sheet.
4. Add an admin page where the owner can see all orders.
5. Commit the changes, merge them into `main`, and preview the site.
6. Check the site against the final-project requirements and add anything missing.
7. Simplify this log.

**What the AI did:**
- **Custom fit:** each jacket's only button opens a form for chest, shoulders, sleeve, back length and waist, in inches or cm. Shoppers also pick a fit, add notes and give their name. The form catches missing or unrealistic numbers. Submitting gives the order a number like `PLR-7K2QX`. The cart and size buttons were switched off with a setting, not deleted.
- **Admin page (`admin.html`):** lists every order with its measurements and status (New, In progress, Done, Cancelled). It has filters, search and a spreadsheet (CSV) export.
- **Order storage:** a Google Apps Script (`order-sheet/Code.gs`) saves each order to a Google Sheet in Peller's account. Only someone with the admin key can read the orders. Until the sheet is connected, the site runs in demo mode: orders are kept in the browser they were placed in, so the full flow can still be demonstrated.
- **Requirements check:** added a quick "For the instructor" guide to the README and updated this log.

**Problems and fixes:**
- An error message read "Enter your shoulders." It now reads "Enter a measurement for shoulders."
- The first admin page showed the order counts twice, so the duplicate was removed.

**How we checked:**
- We tested the forms and the admin page at desktop and phone sizes.
- We ran the Google Sheet script against a simulated sheet and a local test server. Orders placed in the shop appeared on the admin page, wrong admin keys were refused, and status changes were saved.
- We opened the site from the folder in Chrome, and the demo worked from start to finish.
- Not yet tested: the script inside a real Google account, and the site in Safari and Firefox.

## What the AI did not do

- It didn't write the brand content. All product and brand text is Kardin's.
- It didn't choose the features. Each feature came from the group's prompts and the founder's feedback.
- It didn't publish the site. Bentley pushed the code to GitHub, which hosts the live site.
