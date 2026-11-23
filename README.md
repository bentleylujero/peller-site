# Peller — one-page site

A one-page website for Peller, built with plain HTML, CSS and JavaScript.
There is no build step and nothing to install.

```
index.html        the page structure
style.css         all styling, photo effects and animations
content.js        ALL editable text, photos, products and settings
script.js         builds the page from content.js, runs the accordion and motion
images/           photos and the logo
ai_log/           AI use log for IDSC 3102
```

## Open the site

Double-click `index.html`. It opens in your browser and works straight from
the folder (no server needed). The only thing that needs the internet is the
fonts from Google Fonts; offline, the page falls back to system fonts.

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
| `heroIntro` | The opening photo fades in as the circles draw, then the logo fades up |
| `heroDrift` | The circles and ellipse turn slowly (one turn per 2 minutes) |
| `lookbookParallax` | The three lookbook photos move at different speeds when scrolling |
| `ghostPulse` | Ghost-effect copies slowly spread and settle |
| `accordion` | Product rows slide open and closed; + turns into − |
| `rowHover` | Product name slides right and thumbnail grows on hover/focus |
| `collageReveal` | Collage tiles fade in one after another |
| `crtRoll` | Scan lines on `crt` photos drift downward |
| `footerLogo` | The faded footer wordmark slides in from the left |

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

## Notes

- `.claude/launch.json` only tells Claude Code how to preview the site with a
  local server. It is not part of the website and is safe to delete.
- `images/portrait-cap.jpg` is the second lookbook photo, so it does not
  repeat the opening photo (`look-cap-bomber.jpg`) right below it.
