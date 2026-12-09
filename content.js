/* ==========================================================================
   PELLER — SITE CONTENT
   ==========================================================================
   Everything you can see on the page (text, photos, products, effects and
   animation switches) lives in this one file. You never need to touch
   index.html, style.css or script.js to change content.

   HOW TO SWAP A PHOTO
     1. Drop the new photo into the "images" folder (any size or shape works).
     2. Find the entry below that uses the old photo and change its "image"
        to the new file name, for example "images/my-new-photo.jpg".
     3. Update its "alt" text so it describes the new photo.
     4. Save this file and refresh the page.

   HOW TO ADD A PRODUCT
     Copy one of the { name, image, alt, description } blocks inside
     "products", paste it after the last one (keep the comma between blocks),
     and change the four values. The page adds the new row automatically,
     with its own Custom fit button.

   HOW TO CHANGE A PHOTO EFFECT
     Change the "effect" word to one of:
       plain | film | negative | photocopy | ghost | crt

   "focus" is the part of the photo that should stay in view when it is
   cropped, written as "left% top%". "50% 20%" means centred, near the top.

   Text in [square brackets] is a placeholder: replace it with the real text.
   ========================================================================== */

window.SITE = {
  established: "2022",
  year: "2026",
  instagramHandle: "pellerpellerpeller",
  instagramUrl: "https://www.instagram.com/pellerpellerpeller/",
  about: "Peller is an independent clothing brand founded in 2022, focused on creating contemporary apparel with an emphasis on thoughtful design, quality construction, and sustainability. The brand aims to produce versatile, well-crafted garments for individuals who appreciate timeless design, attention to detail, and responsible production.",

  /* The photo that fills the whole opening screen. On wide screens it is
     cropped top and bottom, so "focus" decides which band stays in view. */
  hero: {
    image: "images/look-cap-bomber.jpg",
    effect: "plain",
    focus: "50% 12%",
    alt: "Model in a cropped black bomber jacket and cap, one hand on the brim"
  },

  /* The splash: the first screen visitors see. It is just the opening photo
     above with the logo floating inside a thin blue box. Clicking anywhere
     (or scrolling, or pressing Enter) fades it away and shows the site.
     Set this to false to skip the splash and open straight onto the site. */
  splash: true,

  /* The overlapping stack of three photos. Only the first three are used. */
  lookbook: [
    { image: "images/look-hood.jpg", effect: "film", focus: "50% 35%",
      alt: "Model in the black shell windbreaker with the hood up, head bowed" },
    { image: "images/portrait-cap.jpg", effect: "plain", focus: "45% 50%",
      alt: "Close portrait of a model in a black Peller cap and white tee, head tilted" },
    { image: "images/look-bomber-standing.jpg", effect: "ghost", focus: "50% 20%",
      alt: "Model in a black bomber jacket and cap, hands clasped" }
  ],

  /* SHOP SETTINGS (add to cart)
       sizes:    the size buttons shown on every jacket. A product can have
                 its own list instead, e.g.  sizes: ["M", "L"]
                 Use  sizes: []  for no size buttons.
       currency: put in front of prices.
     PRICES: each product's  price  (a plain number, no $) shows on the page,
     in the cart, and as a subtotal. The prices below are low PLACEHOLDERS
     for the class demo: replace them with Peller's real prices. Delete a
     product's price to show "Prices are confirmed by Peller" instead. */
  shop: {
    /* Peller only sells custom-fit jackets, so there are no standard sizes
       and no cart: each jacket's one button is "Custom fit" (below).
       To bring back standard sizes and the cart, set  cart: true  and
       sizes: ["S", "M", "L", "XL"]  */
    cart: false,
    sizes: [],
    currency: "$",

    /* WHERE ORDERS GO
       ordersUrl: the web-app link of Peller's Google Sheet order script
                  (order-sheet/Code.gs; README "Connect the order sheet"
                  has the steps). With it set, "Submit order" sends the
                  order straight to the sheet and admin.html lists it.
                  Left empty (""), the site runs in DEMO MODE: orders go
                  to Peller on Instagram as before, and a copy is kept in
                  the shopper's own browser, so admin.html can only show
                  orders placed in that same browser. */
    ordersUrl: "",

    /* CUSTOM FIT (made to your measurements)
         Every jacket gets a "Custom fit" button. It opens a panel where the
         shopper types in their body measurements for that jacket, picks a
         fit, adds their name and submits the order. Like the cart, the
         order is copied as a message and sent to Peller on Instagram.
           customFit:    false hides the button on every jacket. A single
                         product can hide it with  customFit: false
           measurements: the boxes in the form, in this order.
             key       a short id, no spaces (never shown)
             label     the name shown on the form and in the order
             help      how to take the measurement
             min, max  the sensible range, in INCHES (the form converts
                       it when the shopper switches to cm)
             optional  true = the shopper may leave it empty
         A product can ask for different measurements with its own
         measurements: [ ... ] list, written the same way. */
    customFit: true,
    measurements: [
      { key: "chest", label: "Chest", min: 28, max: 64,
        help: "Around the fullest part of your chest, under your arms." },
      { key: "shoulders", label: "Shoulders", min: 13, max: 26,
        help: "Across your back, from one shoulder point to the other." },
      { key: "sleeve", label: "Sleeve", min: 18, max: 32,
        help: "From your shoulder point down to your wrist bone, arm relaxed." },
      { key: "length", label: "Back length", min: 18, max: 36,
        help: "From the bone at the base of your neck down to where the jacket should end." },
      { key: "waist", label: "Waist", min: 22, max: 56, optional: true,
        help: "Around your natural waist, just above your hip bones." }
    ]
  },

  /* One row per jacket, in this order. Add as many as you like. */
  products: [
    { name: "Bomber Jacket", price: 12, image: "images/jacket-quilted-bomber.jpg",
      alt: "Black reversible nylon bomber jacket with a quilted collar, laid flat",
      description: "A modern take on the classic bomber, featuring a reversible nylon construction that offers two distinct looks in one versatile piece." },
    { name: "Harrington Jacket", price: 14, image: "images/jacket-zip-harrington.jpg",
      alt: "Black wool Harrington jacket with a zip front and collar, laid flat",
      description: "A structured Harrington jacket crafted from 100% wool, combining a refined feel with a timeless silhouette and everyday versatility." },
    { name: "Chore Jacket", price: 10, image: "images/jacket-chore.jpg",
      alt: "Washed black cotton chore jacket, laid flat",
      description: "A 100% cotton workwear-inspired jacket with a relaxed silhouette, functional detailing, and an emphasis on everyday wearability." },
    { name: "Blue Denim Jacket", price: 11, image: "images/jacket-raw-denim.jpg",
      alt: "Indigo denim jacket with two flap chest pockets, laid flat",
      description: "A Type II-inspired denim jacket crafted from 13 oz denim, reinterpreting a classic workwear silhouette with a structured feel and timeless appeal." },
    { name: "Black Denim Jacket", price: 11, image: "images/jacket-black-denim.jpg",
      alt: "Black denim jacket, laid flat",
      description: "A Type III denim jacket constructed from substantial 16 oz denim, offering a durable, structured feel with a clean, understated look." },
    { name: "Shell Windbreaker", price: 9, image: "images/jacket-hooded-shell.jpg",
      alt: "Black ripstop shell windbreaker with a hood and zip pockets, laid flat",
      description: "A lightweight ripstop shell designed for everyday versatility, offering a functional layer of protection against wind and unpredictable weather." }
  ],

  /* The gap-free mosaic under the jackets. The grid is 12 columns wide and
     6 rows tall on computers.
       cols:  [first column, last column]   e.g. [1, 4] = columns 1 to 4
       rows:  [first row, last row]
       zoom:  how far to zoom in (1 = no zoom, 2 = twice as close)
       focus: the point to zoom in on, "left% top%"
       phone: [columns, rows] the tile covers on phones, where the grid is
              6 columns wide (use 3 or 6 columns). */
  collage: [
    { image: "images/look-hood.jpg", effect: "film", zoom: 1.5, focus: "50% 30%",
      cols: [1, 4], rows: [1, 6], phone: [6, 3],
      alt: "Close crop of the shell windbreaker with the hood up" },
    { image: "images/look-cap-bomber.jpg", effect: "negative", zoom: 2.2, focus: "50% 12%",
      cols: [5, 7], rows: [1, 2], phone: [3, 2],
      alt: "Close crop of the cap and raised hand, shown as a photo negative" },
    { image: "images/look-bomber-standing.jpg", effect: "plain", zoom: 1.5, focus: "50% 22%",
      cols: [8, 12], rows: [1, 3], phone: [3, 2],
      alt: "Close crop of the cap and bomber collar" },
    { image: "images/look-cap-bomber.jpg", effect: "crt", zoom: 1.7, focus: "50% 55%",
      cols: [5, 7], rows: [3, 6], phone: [3, 3],
      alt: "Close crop of the cropped bomber's zip front, with scan lines" },
    { image: "images/look-bomber-standing.jpg", effect: "film", zoom: 2.6, focus: "22% 62%",
      cols: [8, 10], rows: [4, 6], phone: [3, 3],
      alt: "Close crop of the bomber's sleeve" },
    { image: "images/look-cap-bomber.jpg", effect: "film", zoom: 2.4, focus: "50% 90%",
      cols: [11, 12], rows: [4, 6], phone: [6, 2],
      alt: "Close crop of the bomber's hem over a white tee and black jeans" }
  ],

  /* Animation switches. Set any of these to false to turn that piece off.
     Visitors who ask their device for reduced motion never see any of them. */
  motion: {
    heroIntro: true,         // opening photo fades in, then the splash box fades up
    splashFloat: true,       // splash box floats, sways and leans toward the pointer
    lookbookParallax: true,  // the three photos move at different speeds
    ghostPulse: true,        // the ghost-trail copies slowly spread and settle
    accordion: true,         // product rows slide open and closed
    rowHover: true,          // product name and thumbnail move on hover/focus
    collageReveal: true,     // mosaic tiles fade in one after another
    crtRoll: true,           // scan lines on "crt" photos drift downward
    footerLogo: true,        // footer wordmark slides in from the left
    cartPanel: true          // the cart and custom-fit panels slide in from the right
  }
};
