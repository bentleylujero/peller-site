/* ==========================================================================
   PELLER — SCRIPT
   --------------------------------------------------------------------------
   Reads window.SITE (defined in content.js) and builds the page from it.
   No libraries, no modules: it works when index.html is opened by
   double-clicking it.

   1. Motion switches and splash (runs immediately, before the page is drawn)
   2. Helpers
   3. Fill in the small bits of text
   4. Opening photo and splash
   5. Lookbook
   6. Products accordion
   7. Collage
   8. Scroll effects (parallax and reveals)
   9. Cart (add to cart, the cart panel, the order request)
  10. Custom fit (order a jacket made to your measurements)
   ========================================================================== */

(function () {
  "use strict";

  const SITE = window.SITE || {};
  const root = document.documentElement;


  /* 1. MOTION SWITCHES ======================================================
     For every switch that is on in SITE.motion, add a class such as
     "m-heroIntro" to <html>. style.css only animates things when the
     matching class is there. This runs while the <head> is still loading,
     so elements that start hidden never flash on screen first.
     If the device asks for reduced motion, no classes are added at all. */

  const MOTION_FLAGS = [
    "heroIntro", "splashFloat", "lookbookParallax", "ghostPulse",
    "accordion", "rowHover", "collageReveal", "crtRoll", "footerLogo",
    "cartPanel"
  ];

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const motion = SITE.motion || {};

  function motionOn(flag) {
    return !reduceMotion && motion[flag] !== false;   // missing flags count as on
  }

  MOTION_FLAGS.forEach(function (flag) {
    if (motionOn(flag)) root.classList.add("m-" + flag);
  });

  // Splash: decided now too, so the top bar never flashes on screen before
  // the splash covers it. "is-splash" on <html> hides the top bar and the
  // opening labels and stops the page from scrolling (style.css section 14).
  // It is skipped when SITE.splash is false, and when the address points at
  // a section (like .../#jackets), so shared links land where they should.
  const showSplash = SITE.splash !== false && !window.location.hash;
  if (showSplash) root.classList.add("is-splash");


  /* 2. HELPERS ============================================================== */

  const EFFECTS = ["plain", "film", "negative", "photocopy", "ghost", "crt"];

  // The ghost effect's extra copies: how far right each one is shifted and
  // how see-through it is. Listed back to front.
  const GHOST_COPIES = [
    { shift: 54, alpha: 0.18 },
    { shift: 36, alpha: 0.3 },
    { shift: 18, alpha: 0.5 }
  ];

  // Create an element with a class and attributes in one line.
  function el(tag, className, attrs) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    for (const name in attrs || {}) node.setAttribute(name, attrs[name]);
    return node;
  }

  // Build one photo with its effect:
  //   <figure class="photo fx-film [extraClass]">
  //     [ghost copies]  <img>  <span class="fx-grain">
  //   </figure>
  function makePhoto(item, extraClass, lazy) {
    let effect = item.effect || "plain";
    if (EFFECTS.indexOf(effect) === -1) {
      console.warn('Peller: unknown effect "' + effect + '" for ' + item.image + ', using "plain".');
      effect = "plain";
    }

    const figure = el("figure", "photo fx-" + effect + (extraClass ? " " + extraClass : ""));
    if (item.focus) figure.style.setProperty("--focus", item.focus);
    if (item.zoom) figure.style.setProperty("--zoom", item.zoom);

    // Ghost: faded copies go in first, so they sit behind the main photo
    if (effect === "ghost") {
      GHOST_COPIES.forEach(function (copy) {
        const img = el("img", "fx-ghost-copy", { src: item.image, alt: "", "aria-hidden": "true" });
        img.style.setProperty("--shift", copy.shift + "px");
        img.style.setProperty("--alpha", copy.alpha);
        if (lazy) img.loading = "lazy";
        figure.appendChild(img);
      });
    }

    const img = el("img", effect === "ghost" ? "fx-ghost-main" : "", {
      src: item.image,
      alt: item.alt || "",
      decoding: "async"
    });
    if (lazy) img.loading = "lazy";
    figure.appendChild(img);

    // Grain layer (style.css only shows it for film, negative and photocopy)
    figure.appendChild(el("span", "fx-grain", { "aria-hidden": "true" }));
    return figure;
  }


  // Everything below needs the page's HTML to exist, so wait for it.
  document.addEventListener("DOMContentLoaded", function () {
    fillText();
    buildHero();
    buildSplash();
    buildLookbook();
    buildProducts();
    buildCollage();
    startScrollEffects();
    cart.start();
    customFit.start();
  });


  /* 3. FILL IN THE SMALL BITS OF TEXT =======================================
     <span data-site="year"> gets SITE.year, <a data-site-href="instagramUrl">
     gets SITE.instagramUrl as its link, and so on. */

  function fillText() {
    document.querySelectorAll("[data-site]").forEach(function (node) {
      const value = SITE[node.dataset.site];
      if (value != null) node.textContent = value;
    });
    document.querySelectorAll("[data-site-href]").forEach(function (node) {
      const value = SITE[node.dataset.siteHref];
      if (value) node.href = value;
    });
  }


  /* 4. OPENING PHOTO AND SPLASH ============================================= */

  function buildHero() {
    const slot = document.querySelector("[data-hero]");
    if (!slot || !SITE.hero) return;
    const figure = makePhoto(SITE.hero, "hero__photo", false);
    figure.querySelector("img").setAttribute("fetchpriority", "high");
    slot.appendChild(figure);
  }

  /* The splash sits on top of the opening photo: the logo floating inside a
     thin blue 3D box, made of flat <div>s turned in 3D with CSS transforms.

     The box is drawn twice, in two layers that move together:
       - the logo layer uses "difference" blending (like the top bar), so the
         logo stays readable over the dark jacket and the light wall;
       - the lines layer sits on top without blending, so the box stays blue.
     A see-through button covers the whole screen; clicking it, scrolling,
     or pressing Enter fades the splash away. */

  const SPLASH_FADE_MS = 700;           // matches the fade in style.css
  const LOGO_SHAPE = 474 / 2442;        // the wordmark's height ÷ width

  function buildSplash() {
    const splash = document.querySelector("[data-splash]");
    if (!splash) return;
    if (!showSplash) { splash.remove(); return; }

    // Always start at the top of the page, under the splash
    // ("instant" skips the page's smooth scrolling)
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });

    const logoLayer = makeSplashLayer("logo");
    const linesLayer = makeSplashLayer("lines");
    const enter = el("button", "splash__enter", { type: "button", "aria-label": "Enter the Peller site" });
    splash.append(logoLayer, linesLayer, enter);
    splash.hidden = false;

    // While the splash is up, the Tab key only reaches the splash button
    const rest = Array.from(document.body.children).filter(function (node) {
      return node !== splash;
    });
    rest.forEach(function (node) { node.inert = true; });

    // Size the box to the window: wide on phones, about 60% of big screens
    function sizeBox() {
      const vw = window.innerWidth;
      const width = vw < 700 ? vw * 0.78 : Math.min(vw * 0.6, 1060);
      const height = width * 0.34;
      const depth = width * 0.34;
      const logoWidth = width * 0.76;
      splash.style.setProperty("--box-perspective", Math.round(width * 1.9) + "px");

      // Front and back draw all four of their edges; top and bottom only
      // draw their side edges, which are the box's four depth edges.
      // So every edge of the box is drawn exactly once.
      linesLayer.querySelector(".splash__box").innerHTML =
        boxFace(width, height, "translateZ(" + depth / 2 + "px)", "1px") +
        boxFace(width, height, "translateZ(" + -depth / 2 + "px)", "1px") +
        boxFace(width, depth, "translateY(" + -height / 2 + "px) rotateX(90deg)", "0 1px") +
        boxFace(width, depth, "translateY(" + height / 2 + "px) rotateX(90deg)", "0 1px");

      const logo = logoLayer.querySelector(".splash__logo");
      logo.style.width = logoWidth + "px";
      logo.style.margin = (-logoWidth * LOGO_SHAPE / 2) + "px 0 0 " + (-logoWidth / 2) + "px";
    }
    logoLayer.querySelector(".splash__box").innerHTML =
      '<div class="splash__logo"><svg viewBox="0 0 2442 474" focusable="false"><use href="#peller-logo"/></svg></div>';
    sizeBox();
    window.addEventListener("resize", sizeBox);

    // The box leans a little toward the pointer
    if (motionOn("splashFloat")) {
      enter.addEventListener("pointermove", function (event) {
        splash.style.setProperty("--lean-x", (-(event.clientY / window.innerHeight - 0.5) * 14) + "deg");
        splash.style.setProperty("--lean-y", ((event.clientX / window.innerWidth - 0.5) * 20) + "deg");
      });
      enter.addEventListener("pointerleave", function () {
        splash.style.setProperty("--lean-x", "0deg");
        splash.style.setProperty("--lean-y", "0deg");
      });
    }

    // Enter the site: fade the splash out, give the page back, then remove it
    let leaving = false;
    function enterSite() {
      if (leaving) return;
      leaving = true;
      root.classList.remove("is-splash");
      splash.classList.add("is-leaving");
      rest.forEach(function (node) { node.inert = false; });
      if ("scrollRestoration" in history) history.scrollRestoration = "auto";
      window.removeEventListener("resize", sizeBox);
      window.removeEventListener("wheel", onWheel);
      setTimeout(function () { splash.remove(); }, reduceMotion ? 0 : SPLASH_FADE_MS);
    }

    enter.addEventListener("click", enterSite);
    // Scrolling down with a mouse or trackpad also enters
    function onWheel(event) { if (event.deltaY > 0) enterSite(); }
    window.addEventListener("wheel", onWheel, { passive: true });
    // So does swiping up on a phone
    let touchStartY = null;
    enter.addEventListener("touchstart", function (event) {
      touchStartY = event.touches[0].clientY;
    }, { passive: true });
    enter.addEventListener("touchend", function (event) {
      if (touchStartY !== null && touchStartY - event.changedTouches[0].clientY > 40) enterSite();
      touchStartY = null;
    });
  }

  // One splash layer: float (up and down) > lean (toward the pointer) >
  // sway (side to side) > the box itself. Each level only moves one way,
  // so the movements add up instead of overwriting each other.
  function makeSplashLayer(kind) {
    const layer = el("div", "splash__layer splash__layer--" + kind, { "aria-hidden": "true" });
    layer.innerHTML =
      '<div class="splash__float"><div class="splash__lean"><div class="splash__sway">' +
      '<div class="splash__box"></div></div></div></div>';
    return layer;
  }

  // One flat side of the box, centred on the box's middle and then turned
  // into place. "edges" is the CSS border-width (which edges are drawn).
  function boxFace(width, height, transform, edges) {
    return '<div class="splash__face" style="width:' + width + "px;height:" + height + "px;" +
      "margin:" + -height / 2 + "px 0 0 " + -width / 2 + "px;" +
      "transform:" + transform + ";border-width:" + edges + '"></div>';
  }


  /* 5. LOOKBOOK =============================================================
     The layout is designed for exactly three photos, so only the first three
     entries are used. */

  function buildLookbook() {
    const slot = document.querySelector("[data-lookbook]");
    if (!slot) return;
    (SITE.lookbook || []).slice(0, 3).forEach(function (item) {
      slot.appendChild(makePhoto(item, "look", true));
    });
  }


  /* 6. PRODUCTS ACCORDION ===================================================
     One row per product. Each row is a <button> that opens its panel.
     Only one panel is open at a time; clicking the open row closes it.
     The first row starts open. */

  function buildProducts() {
    const list = document.querySelector("[data-products]");
    if (!list) return;

    const rows = (SITE.products || []).map(function (product, index) {
      const id = "product-" + (index + 1);
      const item = el("li", "product");

      // The row button: thumbnail, name, plus sign
      const heading = el("h3", "product__heading");
      const button = el("button", "product__row", {
        type: "button",
        "aria-expanded": "false",
        "aria-controls": id + "-panel",
        "aria-labelledby": id + "-name"   // screen readers announce just the name
      });

      const thumb = el("span", "product__thumb");
      thumb.appendChild(el("img", "", { src: product.image, alt: product.alt || "", loading: "lazy", decoding: "async" }));

      const name = el("span", "product__name", { id: id + "-name" });
      name.textContent = product.name;

      const icon = el("span", "product__icon", { "aria-hidden": "true" });

      button.append(thumb, name, icon);
      heading.appendChild(button);

      // The panel: large photo, description, contact button
      const panel = el("div", "product__panel", { id: id + "-panel", role: "region", "aria-labelledby": id + "-name" });
      const inner = el("div", "product__panel-inner");
      const detail = el("div", "product__detail");

      const large = el("div", "product__large");
      large.appendChild(el("img", "", { src: product.image, alt: product.alt || "", loading: "lazy", decoding: "async" }));

      const text = el("div", "product__text");

      // Price, only if content.js gives one
      if (hasPrice(product)) {
        const price = el("p", "product__price");
        price.textContent = formatPrice(product.price);
        text.appendChild(price);
      }

      const description = el("p", "product__desc");
      description.textContent = product.description;
      text.appendChild(description);

      // Size buttons (radio buttons underneath, so they work with a keyboard)
      const sizes = sizesFor(product);
      let sizeGroup = null;
      if (sizes.length) {
        sizeGroup = el("fieldset", "product__sizes");
        const legend = el("legend", "product__sizes-label");
        legend.textContent = "Size";
        sizeGroup.appendChild(legend);
        sizes.forEach(function (size) {
          const option = el("label", "size");
          const input = el("input", "", { type: "radio", name: id + "-size", value: size });
          const face = el("span", "size__face");
          face.textContent = size;
          option.append(input, face);
          sizeGroup.appendChild(option);
        });
        text.appendChild(sizeGroup);
      }

      // Add to cart, plus the original Instagram contact link
      const actions = el("div", "product__actions");
      const add = el("button", "product__cta product__add", { type: "button" });
      add.textContent = "Add to cart";
      const addNote = el("span", "sr-only");
      addNote.textContent = ": " + product.name;
      add.appendChild(addNote);

      const contact = el("a", "product__contact", { href: SITE.instagramUrl || "#", target: "_blank", rel: "noopener" });
      contact.textContent = "Contact about this piece";
      const note = el("span", "sr-only");
      note.textContent = ": " + product.name + " (opens Instagram in a new tab)";
      contact.appendChild(note);

      // Add to cart only when the cart is on (content.js: shop.cart)
      if (cartOn()) actions.appendChild(add);

      // Custom fit: order this jacket made to the shopper's measurements.
      // With the cart off it is the only way to order, so it gets the main
      // blue button style.
      if (measurementsFor(product).length) {
        const custom = el("button", cartOn() ? "product__custom" : "product__cta product__order",
          { type: "button", "aria-haspopup": "dialog" });
        custom.textContent = "Custom fit";
        const customNote = el("span", "sr-only");
        customNote.textContent = ": order the " + product.name + " made to your measurements";
        custom.appendChild(customNote);
        custom.addEventListener("click", function () { customFit.open(product); });
        actions.appendChild(custom);
      }

      actions.appendChild(contact);
      const hint = el("p", "product__hint", { role: "status" });
      text.append(actions, hint);

      let resetLabel = null;
      add.addEventListener("click", function () {
        let size = "";
        if (sizeGroup) {
          const chosen = sizeGroup.querySelector("input:checked");
          if (!chosen) {
            hint.textContent = "Choose a size first.";
            sizeGroup.querySelector("input").focus();
            return;
          }
          size = chosen.value;
        }
        hint.textContent = "";
        cart.add(product.name, size);

        // Brief "Added" confirmation on the button itself
        add.firstChild.textContent = "Added ✓";
        add.classList.add("is-added");
        clearTimeout(resetLabel);
        resetLabel = setTimeout(function () {
          add.firstChild.textContent = "Add to cart";
          add.classList.remove("is-added");
        }, 1600);
      });
      if (sizeGroup) {
        sizeGroup.addEventListener("change", function () { hint.textContent = ""; });
      }
      detail.append(large, text);
      inner.appendChild(detail);
      panel.appendChild(inner);

      item.append(heading, panel);
      list.appendChild(item);

      button.addEventListener("click", function () {
        setOpen(openIndex === index ? -1 : index);
      });

      return { item: item, button: button };
    });

    let openIndex = -1;

    // Open row number "index" and close every other row (-1 closes them all)
    function setOpen(index) {
      openIndex = index;
      rows.forEach(function (row, i) {
        const isOpen = i === index;
        row.item.classList.toggle("is-open", isOpen);
        row.button.setAttribute("aria-expanded", String(isOpen));
      });
    }

    if (rows.length) setOpen(0);
  }


  /* 7. COLLAGE ==============================================================
     Each tile's cols/rows from content.js become CSS grid positions.
     cols: [1, 4] means "columns 1 to 4", which CSS writes as "1 / 5". */

  function buildCollage() {
    const grid = document.querySelector("[data-collage]");
    if (!grid) return;

    (SITE.collage || []).forEach(function (tile, index) {
      const figure = makePhoto(tile, "tile", true);
      const cols = tile.cols || [1, 12];
      const rows = tile.rows || [1, 1];
      const phone = tile.phone || [6, 2];

      figure.style.setProperty("--col", cols[0] + " / " + (cols[1] + 1));
      figure.style.setProperty("--row", rows[0] + " / " + (rows[1] + 1));
      figure.style.setProperty("--pcol", "span " + phone[0]);
      figure.style.setProperty("--prow", "span " + phone[1]);
      figure.style.setProperty("--i", index);   // used to stagger the reveal
      grid.appendChild(figure);
    });
  }


  /* 8. SCROLL EFFECTS =======================================================
     - Lookbook parallax: one requestAnimationFrame handler moves each photo
       by a slightly different amount as the section scrolls past.
     - Collage and footer reveals: IntersectionObserver adds "is-revealed"
       once, when they come into view, and style.css animates from there. */

  // How fast each lookbook photo drifts, back to front. Bigger = more movement.
  const PARALLAX_SPEEDS = [0.05, 0.1, -0.06];

  function startScrollEffects() {
    if (motionOn("lookbookParallax")) startParallax();
    if (motionOn("collageReveal")) revealWhenVisible(document.querySelector("[data-collage]"), 0.2);
    if (motionOn("footerLogo")) revealWhenVisible(document.querySelector(".footer__mark"), 0.3);
  }

  function startParallax() {
    const section = document.querySelector(".lookbook");
    const photos = Array.from(document.querySelectorAll(".look"));
    if (!section || !photos.length) return;

    let waiting = false;

    function update() {
      waiting = false;
      const box = section.getBoundingClientRect();
      const screenHeight = window.innerHeight;
      if (box.bottom < 0 || box.top > screenHeight) return;   // off screen: skip

      // Distance between the section's centre and the screen's centre
      const offset = box.top + box.height / 2 - screenHeight / 2;
      const strength = window.innerWidth <= 700 ? 0.3 : 1;     // calmer on phones

      photos.forEach(function (photo, i) {
        const shift = offset * (PARALLAX_SPEEDS[i] || 0) * strength;
        photo.style.setProperty("--py", shift.toFixed(1) + "px");
      });
    }

    function requestUpdate() {
      if (waiting) return;
      waiting = true;
      window.requestAnimationFrame(update);
    }

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    update();
  }

  function revealWhenVisible(target, threshold) {
    if (!target) return;
    if (!("IntersectionObserver" in window)) {
      target.classList.add("is-revealed");
      return;
    }
    const observer = new IntersectionObserver(function (entries) {
      if (entries.some(function (entry) { return entry.isIntersecting; })) {
        target.classList.add("is-revealed");
        observer.disconnect();
      }
    }, { threshold: threshold });
    observer.observe(target);
  }


  /* 9. CART =================================================================
     The cart is a list of lines like { name: "Bomber Jacket", size: "M",
     qty: 2 }. It is saved in the browser (localStorage), so it is still there
     after a reload. Prices and sizes come from content.js (SITE.shop and each
     product). Peller takes orders on Instagram, so checking out builds the
     order as a message, copies it, and opens Peller's Instagram. */

  const CART_KEY = "peller-cart";
  const MAX_QTY = 10;
  const shop = SITE.shop || {};

  // shop.cart: false turns off Add to cart, the top-bar Cart and the panel
  function cartOn() {
    return shop.cart !== false;
  }

  function hasPrice(product) {
    return product && typeof product.price === "number" && isFinite(product.price);
  }

  function formatPrice(amount) {
    const whole = Math.round(amount * 100) % 100 === 0;
    return (shop.currency || "$") + amount.toLocaleString("en-US", {
      minimumFractionDigits: whole ? 0 : 2,
      maximumFractionDigits: 2
    });
  }

  function sizesFor(product) {
    const sizes = product.sizes || shop.sizes || [];
    return Array.isArray(sizes) ? sizes.map(String) : [];
  }

  function findProduct(name) {
    return (SITE.products || []).filter(function (p) { return p.name === name; })[0] || null;
  }

  // The measurement boxes for a product's custom-fit form (section 10).
  // An empty list means the product has no Custom fit button.
  function measurementsFor(product) {
    if (!product || shop.customFit === false || product.customFit === false) return [];
    const list = product.measurements || shop.measurements || [];
    if (!Array.isArray(list)) return [];
    return list.filter(function (m) { return m && m.key && m.label; });
  }

  // Copy text to the clipboard. If the browser refuses, select the text in
  // "field" (a <textarea> showing the same text) and try the older copy
  // command. Resolves to true when the text was copied.
  function copyToClipboard(text, field) {
    function selectAndCopy() {
      try {
        field.hidden = false;
        field.select();
        return document.execCommand("copy");
      } catch (e) {
        return false;
      }
    }
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return selectAndCopy(); }
      );
    }
    return Promise.resolve(selectAndCopy());
  }

  const cart = (function () {
    let lines = [];
    let ui = null;

    // Read the saved cart, dropping anything that no longer matches content.js
    function load() {
      let saved = [];
      try { saved = JSON.parse(window.localStorage.getItem(CART_KEY) || "[]"); }
      catch (e) { saved = []; }
      if (!Array.isArray(saved)) return [];
      return saved.filter(function (line) {
        return line && typeof line.name === "string" && findProduct(line.name) &&
          typeof line.size === "string" && Number.isInteger(line.qty) && line.qty > 0;
      }).map(function (line) {
        return { name: line.name, size: line.size, qty: Math.min(line.qty, MAX_QTY) };
      });
    }

    function save() {
      try { window.localStorage.setItem(CART_KEY, JSON.stringify(lines)); }
      catch (e) { /* storage blocked: the cart still works until the page closes */ }
    }

    function count() {
      return lines.reduce(function (sum, line) { return sum + line.qty; }, 0);
    }

    function allPriced() {
      return lines.length > 0 && lines.every(function (line) { return hasPrice(findProduct(line.name)); });
    }

    function subtotal() {
      return lines.reduce(function (sum, line) { return sum + findProduct(line.name).price * line.qty; }, 0);
    }

    function describe(line) {
      return line.name + (line.size ? " (size " + line.size + ")" : "");
    }

    function announce(message) {
      if (!ui || !ui.announce) return;
      ui.announce.textContent = "";
      // A tiny delay makes screen readers read repeated messages again
      setTimeout(function () { ui.announce.textContent = message; }, 50);
    }

    function itemsLabel(n) { return n + (n === 1 ? " item" : " items"); }

    function add(name, size) {
      const existing = lines.filter(function (l) { return l.name === name && l.size === size; })[0];
      if (existing) existing.qty = Math.min(existing.qty + 1, MAX_QTY);
      else lines.push({ name: name, size: size, qty: 1 });
      save();
      render();
      announce("Added " + describe({ name: name, size: size }) + " to the cart. " + itemsLabel(count()) + " in the cart.");
    }

    function setQty(index, qty) {
      const line = lines[index];
      if (!line) return;
      if (qty < 1) return remove(index);
      line.qty = Math.min(qty, MAX_QTY);
      save();
      render();
      announce(describe(line) + ": quantity " + line.qty + ".");
    }

    function remove(index) {
      const line = lines.splice(index, 1)[0];
      save();
      render();
      if (line) announce("Removed " + describe(line) + ". " + itemsLabel(count()) + " in the cart.");
      // Keep keyboard focus inside the panel after a row disappears
      if (ui && ui.dialog.open) {
        const next = ui.list.querySelector(".cart__line:nth-child(" + (index + 1) + ") .cart__qty-btn") ||
                     ui.list.querySelector(".cart__line:last-child .cart__qty-btn") || ui.close;
        next.focus();
      }
    }

    // The order message sent to Peller on Instagram
    function orderMessage() {
      const priced = allPriced();
      const rows = lines.map(function (line) {
        const product = findProduct(line.name);
        return "- " + describe(line) + " × " + line.qty +
          (priced ? " — " + formatPrice(product.price * line.qty) : "");
      });
      return "Hi Peller, I'd like to order:\n" + rows.join("\n") +
        (priced ? "\nSubtotal: " + formatPrice(subtotal()) : "") +
        "\nCould you confirm availability and how to pay? Thanks!";
    }

    function copyText(text) {
      return copyToClipboard(text, ui.message);
    }

    function checkout() {
      if (!lines.length) return;
      const message = orderMessage();
      ui.message.value = message;
      ui.message.hidden = false;
      ui.message.rows = Math.min(lines.length + 4, 10);

      // Open Instagram straight away (inside the click, so it isn't blocked)
      const handle = SITE.instagramHandle ? "@" + SITE.instagramHandle : "Peller";
      if (SITE.instagramUrl) window.open(SITE.instagramUrl, "_blank", "noopener");

      copyText(message).then(function (copied) {
        ui.status.textContent = copied
          ? "Order copied. Paste it into a message to " + handle + " on Instagram."
          : "Copy the order below and send it to " + handle + " on Instagram.";
        if (!copied) ui.message.select();
      });
    }

    function render() {
      if (!ui) return;
      const n = count();

      // Top bar button
      ui.count.textContent = "(" + n + ")";
      ui.open.setAttribute("aria-label", "Cart, " + itemsLabel(n));

      // Lines
      ui.list.textContent = "";
      lines.forEach(function (line, index) {
        const product = findProduct(line.name);
        const row = el("li", "cart__line");

        const thumb = el("span", "cart__thumb");
        thumb.appendChild(el("img", "", { src: product.image, alt: "", decoding: "async" }));

        const info = el("div", "cart__info");
        const name = el("p", "cart__name");
        name.textContent = product.name;
        info.appendChild(name);
        if (line.size) {
          const size = el("p", "cart__meta");
          size.textContent = "Size " + line.size;
          info.appendChild(size);
        }
        if (hasPrice(product)) {
          const price = el("p", "cart__meta");
          price.textContent = formatPrice(product.price) + " each";
          info.appendChild(price);
        }

        // Quantity: − n +
        const qty = el("div", "cart__qty", { role: "group", "aria-label": "Quantity for " + describe(line) });
        const minus = el("button", "cart__qty-btn", { type: "button", "aria-label": "Decrease quantity of " + describe(line) });
        minus.textContent = "−";
        const value = el("span", "cart__qty-value");
        value.textContent = line.qty;
        const plus = el("button", "cart__qty-btn", { type: "button", "aria-label": "Increase quantity of " + describe(line) });
        plus.textContent = "+";
        if (line.qty >= MAX_QTY) plus.disabled = true;
        minus.addEventListener("click", function () { setQty(index, line.qty - 1); keepFocus(index, 0); });
        plus.addEventListener("click", function () { setQty(index, line.qty + 1); keepFocus(index, 1); });
        qty.append(minus, value, plus);

        const removeBtn = el("button", "cart__remove", { type: "button" });
        removeBtn.textContent = "Remove";
        const removeNote = el("span", "sr-only");
        removeNote.textContent = " " + describe(line);
        removeBtn.appendChild(removeNote);
        removeBtn.addEventListener("click", function () { remove(index); });

        info.append(qty, removeBtn);
        row.append(thumb, info);

        if (hasPrice(product)) {
          const lineTotal = el("p", "cart__line-total");
          lineTotal.textContent = formatPrice(product.price * line.qty);
          row.appendChild(lineTotal);
        }
        ui.list.appendChild(row);
      });

      // Empty state, totals and checkout
      const empty = lines.length === 0;
      ui.empty.hidden = !empty;
      ui.foot.hidden = empty;
      const priced = allPriced();
      ui.totalRow.hidden = !priced;
      ui.total.textContent = priced ? formatPrice(subtotal()) : "";
      const handle = SITE.instagramHandle ? "@" + SITE.instagramHandle : "Peller";
      ui.note.textContent = (priced ? "" : "Prices are confirmed by Peller when you send your order. ") +
        "Peller takes orders on Instagram: this copies your order and opens " + handle + ".";
      ui.status.textContent = "";
      ui.message.hidden = true;
    }

    // After − or + rebuilds the list, put focus back on the same button
    function keepFocus(index, which) {
      const row = ui.list.children[index];
      const target = row ? row.querySelectorAll(".cart__qty-btn")[which] : null;
      if (target && !target.disabled) target.focus();
      else if (row) row.querySelector(".cart__qty-btn").focus();
    }

    function openPanel() {
      render();
      if (typeof ui.dialog.showModal === "function") ui.dialog.showModal();
      else ui.dialog.setAttribute("open", "");
    }

    function closePanel() {
      if (typeof ui.dialog.close === "function") ui.dialog.close();
      else ui.dialog.removeAttribute("open");
    }

    function start() {
      const dialog = document.querySelector("[data-cart]");
      const open = document.querySelector("[data-cart-open]");
      if (!dialog || !open) return;

      // Cart switched off: take the top-bar button and the panel off the page
      if (!cartOn()) {
        open.closest("li").remove();
        dialog.remove();
        return;
      }
      ui = {
        dialog: dialog,
        open: open,
        count: open.querySelector("[data-cart-count]"),
        close: dialog.querySelector("[data-cart-close]"),
        list: dialog.querySelector("[data-cart-list]"),
        empty: dialog.querySelector("[data-cart-empty]"),
        foot: dialog.querySelector("[data-cart-foot]"),
        totalRow: dialog.querySelector("[data-cart-total-row]"),
        total: dialog.querySelector("[data-cart-total]"),
        note: dialog.querySelector("[data-cart-note]"),
        checkout: dialog.querySelector("[data-cart-checkout]"),
        status: dialog.querySelector("[data-cart-status]"),
        message: dialog.querySelector("[data-cart-message]"),
        announce: document.querySelector("[data-cart-announce]")
      };
      lines = load();

      open.addEventListener("click", openPanel);
      ui.close.addEventListener("click", closePanel);
      ui.checkout.addEventListener("click", checkout);
      // Clicking the dimmed area outside the panel closes it
      dialog.addEventListener("click", function (event) {
        if (event.target === dialog) closePanel();
      });
      // Another tab changed the cart: show the same thing here
      window.addEventListener("storage", function (event) {
        if (event.key === CART_KEY) { lines = load(); render(); }
      });
      render();
    }

    return { start: start, add: add };
  })();


  /* 10. CUSTOM FIT ==========================================================
     A jacket's "Custom fit" button opens a second panel (it looks like the
     cart). The shopper types in their body measurements for that jacket,
     picks a fit and adds their name, then submits the order. Like the cart,
     the order goes to Peller on Instagram: it is written as a message with
     an order number, copied, and Instagram opens.

     The measurement boxes come from content.js (SITE.shop.measurements, or
     the product's own list). Their ranges are in inches; switching to cm
     converts both the ranges and anything already typed. With "Remember my
     measurements" ticked, the measurements and fit are saved in the browser
     (localStorage) and filled in next time. Nothing else is saved. */

  const FIT_KEY = "peller-measurements";
  const CM_PER_INCH = 2.54;
  const UNIT_WORDS = { in: "inches", cm: "centimetres" };
  const ORDER_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";   // no 0/O or 1/I/L to mix up
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  // The Google Sheet order script's link (content.js: shop.ordersUrl).
  // Empty = demo mode: orders go by Instagram and a copy is kept in this
  // browser under DEMO_ORDERS_KEY, which admin.html reads.
  const ORDERS_URL = String(shop.ordersUrl || "").trim();
  const DEMO_ORDERS_KEY = "peller-orders";

  const customFit = (function () {
    let ui = null;
    let product = null;       // the jacket being ordered
    let unit = "in";
    let values = {};          // measurement key -> text as typed (in the current unit)
    let inputs = {};          // measurement key -> its <input>
    let checkedSaved = false; // saved measurements are looked for once, on first open
    let submitted = false;    // an order was just submitted: start fresh next time
    let sending = false;      // waiting for the order sheet to answer

    // "40", "40.5" or "40,5" -> a number. Anything else -> NaN.
    function parse(text) {
      const clean = String(text == null ? "" : text).trim().replace(",", ".");
      return /^\d*\.?\d+$/.test(clean) ? parseFloat(clean) : NaN;
    }

    // One decimal place at most: 101.60 -> "101.6", 40.0 -> "40"
    function tidy(n) {
      return String(Math.round(n * 10) / 10);
    }

    // A measurement's allowed range in the current unit
    function rangeOf(m) {
      const scale = unit === "cm" ? CM_PER_INCH : 1;
      return {
        min: typeof m.min === "number" ? Math.floor(m.min * scale) : null,
        max: typeof m.max === "number" ? Math.ceil(m.max * scale) : null
      };
    }

    /* Saved measurements ------------------------------------------------- */

    function loadSaved() {
      try {
        const saved = JSON.parse(window.localStorage.getItem(FIT_KEY) || "null");
        if (saved && typeof saved === "object" && saved.values && typeof saved.values === "object") {
          return saved;
        }
      } catch (e) { /* unreadable or blocked: nothing saved */ }
      return null;
    }

    function save() {
      // Keep any saved measurements this jacket doesn't ask for (another
      // jacket might), converted to the current unit
      const saved = loadSaved();
      const keep = saved ? saved.values : {};
      const factor = !saved || (saved.unit === "cm") === (unit === "cm") ? 1
        : unit === "cm" ? CM_PER_INCH : 1 / CM_PER_INCH;
      const all = {};
      Object.keys(keep).forEach(function (key) {
        const n = parse(keep[key]);
        if (!isNaN(n)) all[key] = tidy(n * factor);
      });
      Object.keys(values).forEach(function (key) {
        const n = parse(values[key]);
        if (!isNaN(n)) all[key] = tidy(n);
        else delete all[key];
      });
      try {
        window.localStorage.setItem(FIT_KEY, JSON.stringify({ unit: unit, values: all, fit: fitStyle() }));
      } catch (e) { /* storage blocked: nothing is remembered */ }
    }

    function forget() {
      try { window.localStorage.removeItem(FIT_KEY); } catch (e) { /* nothing to remove */ }
    }

    // First time the panel opens: fill in what was saved last time
    function restoreSaved() {
      checkedSaved = true;
      const saved = loadSaved();
      if (!saved) return;
      unit = saved.unit === "cm" ? "cm" : "in";
      values = {};
      Object.keys(saved.values).forEach(function (key) {
        if (!isNaN(parse(saved.values[key]))) values[key] = String(saved.values[key]);
      });
      ui.units.forEach(function (radio) { radio.checked = radio.value === unit; });
      ui.styles.forEach(function (radio) { if (radio.value === saved.fit) radio.checked = true; });
      ui.remember.checked = true;
      ui.saved.hidden = false;
    }

    /* The form ----------------------------------------------------------- */

    function fitStyle() {
      const chosen = ui.styles.filter(function (radio) { return radio.checked; })[0];
      return chosen ? chosen.value : "Regular";
    }

    // The jacket at the top of the panel
    function fillItem() {
      ui.item.textContent = "";
      const thumb = el("span", "cart__thumb");
      thumb.appendChild(el("img", "", { src: product.image, alt: "", decoding: "async" }));
      const info = el("div");
      const name = el("p", "cart__name");
      name.textContent = product.name;
      const meta = el("p", "cart__meta");
      meta.textContent = (hasPrice(product) ? formatPrice(product.price) + " · " : "") + "Made to your measurements";
      info.append(name, meta);
      ui.item.append(thumb, info);
    }

    // One labelled box per measurement, built from content.js
    function buildFields() {
      ui.fields.textContent = "";
      inputs = {};
      measurementsFor(product).forEach(function (m) {
        const id = "fit-m-" + m.key;
        const field = el("div", "fit__field");

        const label = el("label", "fit__label", { for: id });
        label.textContent = m.label;
        const unitNote = el("span", "sr-only", { "data-fit-unit-word": "" });
        label.appendChild(unitNote);
        if (m.optional) {
          const optional = el("span", "fit__optional");
          optional.textContent = " (optional)";
          label.appendChild(optional);
        }

        const describedBy = [];
        let help = null;
        if (m.help) {
          help = el("p", "fit__help", { id: id + "-help" });
          help.textContent = m.help;
          describedBy.push(help.id);
        }
        describedBy.push(id + "-error");

        const box = el("div", "fit__measure");
        const input = el("input", "fit__text", {
          id: id,
          type: "text",
          inputmode: "decimal",
          autocomplete: "off",
          "aria-describedby": describedBy.join(" ")
        });
        if (!m.optional) input.required = true;
        input.value = values[m.key] || "";
        const suffix = el("span", "fit__unit", { "aria-hidden": "true", "data-fit-unit-suffix": "" });
        box.append(input, suffix);

        const error = el("p", "fit__field-error", { id: id + "-error" });

        input.addEventListener("input", function () {
          values[m.key] = input.value;
          showError(input, "");
        });

        field.append(label);
        if (help) field.append(help);
        field.append(box, error);
        ui.fields.appendChild(field);
        inputs[m.key] = input;
      });
      showUnit();
    }

    // Write the unit next to every box ("in" on screen, "inches" for screen readers)
    function showUnit() {
      ui.fields.querySelectorAll("[data-fit-unit-suffix]").forEach(function (node) { node.textContent = unit; });
      ui.fields.querySelectorAll("[data-fit-unit-word]").forEach(function (node) { node.textContent = ", in " + UNIT_WORDS[unit]; });
    }

    // Switch inches <-> cm, converting what's already typed
    function setUnit(next) {
      if (next === unit) return;
      const factor = next === "cm" ? CM_PER_INCH : 1 / CM_PER_INCH;
      Object.keys(values).forEach(function (key) {
        const n = parse(values[key]);
        if (!isNaN(n)) values[key] = tidy(n * factor);
      });
      unit = next;
      Object.keys(inputs).forEach(function (key) { inputs[key].value = values[key] || ""; });
      showUnit();
      // Range messages name the unit, so check again any box showing one
      measurementsFor(product).forEach(function (m) {
        const input = inputs[m.key];
        if (input && input.getAttribute("aria-invalid") === "true") showError(input, problemWith(m, input.value));
      });
    }

    function showError(input, message) {
      const error = document.getElementById(input.id + "-error");
      if (error) error.textContent = message;
      if (message) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
      input.closest(".fit__field").classList.toggle("is-invalid", !!message);
      if (!message && !ui.form.querySelector("[aria-invalid='true']")) ui.error.textContent = "";
    }

    // What's wrong with one measurement ("" if nothing)
    function problemWith(m, text) {
      const clean = String(text).trim();
      if (!clean) return m.optional ? "" : "Enter a measurement for " + m.label.toLowerCase() + ".";
      const n = parse(clean);
      if (isNaN(n) || n <= 0) return "Enter a number, like " + (unit === "cm" ? "102 or 101.5" : "40 or 40.5") + ".";
      const range = rangeOf(m);
      if ((range.min !== null && n < range.min) || (range.max !== null && n > range.max)) {
        return m.label + " should be between " + range.min + " and " + range.max + " " + unit +
          ". Check the units above.";
      }
      return "";
    }

    // Check every box; returns the boxes with problems, top to bottom
    function check() {
      const bad = [];
      measurementsFor(product).forEach(function (m) {
        const input = inputs[m.key];
        const message = problemWith(m, input.value);
        showError(input, message);
        if (message) bad.push(input);
      });

      const nameMessage = ui.name.value.trim() ? "" : "Enter your name.";
      showError(ui.name, nameMessage);
      if (nameMessage) bad.push(ui.name);

      const email = ui.email.value.trim();
      const emailMessage = !email
        ? (ORDERS_URL ? "Enter your email, so Peller can reply." : "")
        : !EMAIL_PATTERN.test(email) ? "Check your email address, like name@example.com." : "";
      showError(ui.email, emailMessage);
      if (emailMessage) bad.push(ui.email);

      return bad;
    }

    /* The order ---------------------------------------------------------- */

    function orderNumber() {
      const picks = new Uint32Array(5);
      if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(picks);
      else for (let i = 0; i < picks.length; i++) picks[i] = Math.floor(Math.random() * 1e9);
      let code = "";
      picks.forEach(function (n) { code += ORDER_CHARS[n % ORDER_CHARS.length]; });
      return "PLR-" + code;
    }

    // The message sent to Peller on Instagram
    function orderMessage(number) {
      const notes = ui.notes.value.trim().replace(/\s*\n\s*/g, " ");
      const email = ui.email.value.trim();
      const lines = [
        "Hi Peller, I'd like to order the " + product.name + " made to my measurements.",
        "Order number: " + number,
        ""
      ];
      if (hasPrice(product)) lines.push("Price shown: " + formatPrice(product.price));
      lines.push("Fit: " + fitStyle());
      lines.push("Measurements (" + UNIT_WORDS[unit] + "):");
      measurementsFor(product).forEach(function (m) {
        const n = parse(inputs[m.key].value);
        if (!isNaN(n)) lines.push("- " + m.label + ": " + tidy(n) + " " + unit);
      });
      if (notes) lines.push("Notes: " + notes);
      lines.push("", "Name: " + ui.name.value.trim());
      if (email) lines.push("Email: " + email);
      lines.push("", "Could you confirm the final price, timing and how to pay? Thanks!");
      return lines.join("\n");
    }

    function handle() {
      return SITE.instagramHandle ? "@" + SITE.instagramHandle : "Peller";
    }

    // The order as data, for the order sheet (or the demo list) and admin.html
    function orderData(number) {
      return {
        number: number,
        placedAt: new Date().toISOString(),
        status: "New",
        jacket: product.name,
        price: hasPrice(product) ? product.price : null,
        fit: fitStyle(),
        unit: unit,
        measurements: measurementsFor(product).map(function (m) {
          const n = parse(inputs[m.key].value);
          return isNaN(n) ? null : { label: m.label, value: tidy(n) };
        }).filter(Boolean),
        notes: ui.notes.value.trim(),
        name: ui.name.value.trim(),
        email: ui.email.value.trim()
      };
    }

    // Send the order to the Google Sheet script. A plain-text body keeps it
    // a "simple" request, so the browser doesn't need a CORS pre-check.
    function sendOrder(order) {
      return fetch(ORDERS_URL, { method: "POST", body: JSON.stringify({ action: "add", order: order }) })
        .then(function (response) { return response.json(); })
        .then(function (reply) {
          if (!reply || !reply.ok) throw new Error((reply && reply.error) || "Order not saved");
        });
    }

    // Demo mode: keep a copy in this browser so admin.html can show it
    function keepDemoOrder(order) {
      try {
        const list = JSON.parse(window.localStorage.getItem(DEMO_ORDERS_KEY) || "[]");
        const orders = Array.isArray(list) ? list : [];
        orders.push(order);
        window.localStorage.setItem(DEMO_ORDERS_KEY, JSON.stringify(orders.slice(-200)));
      } catch (e) { /* storage blocked: the order still goes by Instagram */ }
    }

    function showDone(number, message) {
      submitted = true;
      ui.form.hidden = true;
      ui.done.hidden = false;
      ui.doneTitle.textContent = "Order " + number;
      ui.message.value = message;
      ui.status.textContent = "";
      ui.body.scrollTop = 0;
      ui.doneTitle.focus();
    }

    function submit(event) {
      event.preventDefault();
      if (sending) return;
      const bad = check();
      if (bad.length) {
        ui.error.textContent = bad.length === 1
          ? "Check the highlighted box above."
          : "Check the " + bad.length + " highlighted boxes above.";
        bad[0].focus();
        return;
      }
      ui.error.textContent = "";

      if (ui.remember.checked) save();
      else forget();

      const order = orderData(orderNumber());
      const message = orderMessage(order.number);

      // Order sheet connected: send it there and wait for the answer
      if (ORDERS_URL) {
        sending = true;
        ui.submit.disabled = true;
        ui.submit.textContent = "Sending…";
        sendOrder(order).then(function () {
          showDone(order.number, message);
          ui.status.textContent = "Peller has your order. They will contact you at " + order.email +
            " to confirm the price, timing and payment. Keep your order number.";
        }, function () {
          ui.error.textContent = "Your order didn't go through. Check your connection and try again.";
        }).then(function () {
          sending = false;
          ui.submit.disabled = false;
          ui.submit.textContent = "Submit order";
        });
        return;
      }

      // Demo mode: keep a copy for admin.html, then send it by Instagram.
      // Copy first, while this page still has focus, then open Instagram
      // (inside the click, so the new tab isn't blocked)
      keepDemoOrder(order);
      showDone(order.number, message);
      const copying = copyToClipboard(message, ui.message);
      if (SITE.instagramUrl) window.open(SITE.instagramUrl, "_blank", "noopener");
      copying.then(showCopyResult);
    }

    function showCopyResult(copied) {
      if (ORDERS_URL) {
        ui.status.textContent = copied ? "Order details copied." : "Copy your order details from the box below.";
        if (!copied) ui.message.select();
        return;
      }
      ui.status.textContent = copied
        ? "Your order is copied. To send it, paste it into a message to " + handle() + " on Instagram."
        : "To send your order, copy the message below and paste it into a message to " + handle() + " on Instagram.";
      if (!copied) ui.message.select();
    }

    // Back from the confirmation to the form, everything still filled in
    function showForm() {
      ui.done.hidden = true;
      ui.form.hidden = false;
      ui.error.textContent = "";
    }

    /* Opening and closing ------------------------------------------------ */

    function open(next) {
      if (!ui || !next) return;
      if (!checkedSaved) restoreSaved();

      // After a submitted order, start a new one: the measurements, fit and
      // name stay (they belong to the shopper), the notes don't
      if (submitted) {
        submitted = false;
        ui.notes.value = "";
      }

      product = next;
      showForm();
      fillItem();
      buildFields();
      [ui.name, ui.email].forEach(function (input) { showError(input, ""); });
      ui.body.scrollTop = 0;

      if (typeof ui.dialog.showModal === "function") ui.dialog.showModal();
      else ui.dialog.setAttribute("open", "");
    }

    function close() {
      if (typeof ui.dialog.close === "function") ui.dialog.close();
      else ui.dialog.removeAttribute("open");
    }

    function start() {
      const dialog = document.querySelector("[data-fit]");
      if (!dialog) return;
      ui = {
        dialog: dialog,
        body: dialog.querySelector(".fit__body"),
        item: dialog.querySelector("[data-fit-item]"),
        form: dialog.querySelector("[data-fit-form]"),
        submit: dialog.querySelector("[data-fit-form] button[type='submit']"),
        fields: dialog.querySelector("[data-fit-fields]"),
        units: Array.from(dialog.querySelectorAll("[data-fit-unit]")),
        styles: Array.from(dialog.querySelectorAll("[data-fit-style]")),
        saved: dialog.querySelector("[data-fit-saved]"),
        notes: dialog.querySelector("[data-fit-notes]"),
        name: dialog.querySelector("[data-fit-name]"),
        email: dialog.querySelector("[data-fit-email]"),
        remember: dialog.querySelector("[data-fit-remember]"),
        note: dialog.querySelector("[data-fit-note]"),
        error: dialog.querySelector("[data-fit-error]"),
        done: dialog.querySelector("[data-fit-done]"),
        doneTitle: dialog.querySelector("[data-fit-done-title]"),
        status: dialog.querySelector("[data-fit-status]"),
        message: dialog.querySelector("[data-fit-message]"),
        instagram: dialog.querySelector("[data-fit-instagram]")
      };

      if (ORDERS_URL) {
        // Orders go straight to Peller, who needs an email to reply to
        ui.note.textContent = "Submitting sends your order, with your measurements, to Peller. " +
          "Peller confirms the final price by email.";
        ui.email.required = true;
        const optional = dialog.querySelector("label[for='fit-email'] .fit__optional");
        if (optional) optional.remove();
        ui.instagram.firstChild.textContent = "Message Peller";
      } else {
        ui.note.textContent = "Submitting copies your order, with your measurements and an order number, " +
          "and opens " + handle() + " on Instagram so you can send it. Peller confirms the final price.";
      }
      if (SITE.instagramUrl) ui.instagram.href = SITE.instagramUrl;
      else ui.instagram.hidden = true;

      ui.units.forEach(function (radio) {
        radio.addEventListener("change", function () { if (radio.checked) setUnit(radio.value); });
      });
      [ui.name, ui.email].forEach(function (input) {
        input.addEventListener("input", function () { showError(input, ""); });
      });
      ui.form.addEventListener("submit", submit);

      dialog.querySelector("[data-fit-forget]").addEventListener("click", function () {
        forget();
        values = {};
        Object.keys(inputs).forEach(function (key) { inputs[key].value = ""; showError(inputs[key], ""); });
        ui.remember.checked = false;
        ui.saved.hidden = true;
        const first = inputs[Object.keys(inputs)[0]];
        if (first) first.focus();
      });

      dialog.querySelector("[data-fit-copy]").addEventListener("click", function () {
        copyToClipboard(ui.message.value, ui.message).then(showCopyResult);
      });
      dialog.querySelector("[data-fit-edit]").addEventListener("click", function () {
        submitted = false;
        showForm();
        const first = inputs[Object.keys(inputs)[0]];
        if (first) first.focus();
      });

      dialog.querySelector("[data-fit-close]").addEventListener("click", close);
      // Clicking the dimmed area outside the panel closes it
      dialog.addEventListener("click", function (event) {
        if (event.target === dialog) close();
      });
    }

    return { start: start, open: open };
  })();
})();
