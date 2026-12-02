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

      actions.append(add, contact);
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
      if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return false; });
      }
      try {
        ui.message.hidden = false;
        ui.message.select();
        return Promise.resolve(document.execCommand("copy"));
      } catch (e) {
        return Promise.resolve(false);
      }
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
})();
