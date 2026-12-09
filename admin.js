/* ==========================================================================
   PELLER — ADMIN (orders page, admin.html)
   --------------------------------------------------------------------------
   Lists every custom-fit order with its measurements, so the owner can
   work through them: filter by status, search, open an order, change its
   status, and export everything as a CSV file for Excel or Sheets.

   Where the orders come from:
     - Order sheet connected (content.js: shop.ordersUrl is set): from the
       Google Sheet script (order-sheet/Code.gs). The page asks for the
       admin key first and keeps it only until the tab is closed.
     - Demo mode (shop.ordersUrl is empty): from this browser's storage,
       where the shop keeps a copy of each order placed in this browser.
   ========================================================================== */

(function () {
  "use strict";

  const SITE = window.SITE || {};
  const shop = SITE.shop || {};
  const ORDERS_URL = String(shop.ordersUrl || "").trim();
  const DEMO_KEY = "peller-orders";          // same key the shop writes
  const ADMIN_KEY_STORE = "peller-admin-key";  // sessionStorage: gone when the tab closes
  const STATUSES = ["New", "In progress", "Done", "Cancelled"];
  const FILTERS = ["All"].concat(STATUSES);

  let ui = null;
  let orders = [];          // newest first
  let filter = "All";
  let query = "";
  let adminKey = "";
  const openOrders = {};    // order number -> true while its details are open

  /* Helpers ------------------------------------------------------------- */

  function el(tag, className, attrs) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    for (const name in attrs || {}) node.setAttribute(name, attrs[name]);
    return node;
  }

  function text(tag, className, value) {
    const node = el(tag, className);
    node.textContent = value;
    return node;
  }

  function formatPrice(amount) {
    if (typeof amount !== "number" || !isFinite(amount)) return "";
    return (shop.currency || "$") + amount.toLocaleString("en-US", { maximumFractionDigits: 2 });
  }

  function formatDate(iso) {
    const date = new Date(iso);
    if (isNaN(date)) return "";
    return date.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
  }

  function setStatusLine(message) {
    ui.status.textContent = message;
  }

  // Keep only orders that look right, newest first
  function tidyOrders(list) {
    return (Array.isArray(list) ? list : []).filter(function (o) {
      return o && typeof o.number === "string";
    }).map(function (o) {
      return {
        number: o.number,
        placedAt: o.placedAt || "",
        status: STATUSES.indexOf(o.status) === -1 ? "New" : o.status,
        jacket: String(o.jacket || ""),
        price: typeof o.price === "number" ? o.price : null,
        fit: String(o.fit || ""),
        unit: o.unit === "cm" ? "cm" : "in",
        measurements: Array.isArray(o.measurements) ? o.measurements : [],
        notes: String(o.notes || ""),
        name: String(o.name || ""),
        email: String(o.email || "")
      };
    }).sort(function (a, b) { return String(b.placedAt).localeCompare(String(a.placedAt)); });
  }

  /* Where orders live ---------------------------------------------------- */

  function readDemo() {
    try { return JSON.parse(window.localStorage.getItem(DEMO_KEY) || "[]"); }
    catch (e) { return []; }
  }

  function writeDemo(list) {
    try { window.localStorage.setItem(DEMO_KEY, JSON.stringify(list.slice().reverse())); }
    catch (e) { /* storage blocked */ }
  }

  // Ask the order sheet script for something; resolves to its reply
  function ask(action, extra) {
    const body = Object.assign({ action: action, key: adminKey }, extra || {});
    return fetch(ORDERS_URL, { method: "POST", body: JSON.stringify(body) })
      .then(function (response) { return response.json(); })
      .then(function (reply) {
        if (!reply || !reply.ok) throw new Error((reply && reply.error) || "No answer from the order sheet");
        return reply;
      });
  }

  function loadOrders() {
    if (!ORDERS_URL) {
      orders = tidyOrders(readDemo());
      render();
      return Promise.resolve();
    }
    setStatusLine("Loading orders…");
    return ask("list").then(function (reply) {
      orders = tidyOrders(reply.orders);
      render();
      setStatusLine("Updated " + new Date().toLocaleTimeString("en-US", { timeStyle: "short" }) + ".");
    });
  }

  function changeStatus(order, status, select) {
    const before = order.status;
    order.status = status;
    render();
    if (!ORDERS_URL) {
      writeDemo(orders);
      setStatusLine(order.number + " marked " + status + ".");
      return;
    }
    setStatusLine("Saving " + order.number + "…");
    ask("status", { number: order.number, status: status }).then(function () {
      setStatusLine(order.number + " marked " + status + ".");
    }, function (error) {
      order.status = before;
      render();
      setStatusLine("Couldn't save " + order.number + ": " + error.message + ". Try again.");
    });
  }

  /* Drawing the page ----------------------------------------------------- */

  function matches(order) {
    if (filter !== "All" && order.status !== filter) return false;
    if (!query) return true;
    return [order.number, order.name, order.email, order.jacket, order.notes]
      .join(" ").toLowerCase().indexOf(query) !== -1;
  }

  function render() {
    // Filter buttons show how many orders each status has
    ui.filters.querySelectorAll("input").forEach(function (input) {
      const count = input.value === "All" ? orders.length
        : orders.filter(function (o) { return o.status === input.value; }).length;
      input.nextSibling.textContent = input.value + " (" + count + ")";
    });

    const shown = orders.filter(matches);
    ui.list.textContent = "";
    shown.forEach(function (order) { ui.list.appendChild(orderCard(order)); });

    ui.empty.hidden = shown.length > 0;
    ui.empty.textContent = orders.length === 0
      ? "No orders yet. They appear here as soon as a shopper submits a custom-fit order."
      : "No orders match. Try another filter or search.";
    if (!ORDERS_URL) ui.clear.hidden = orders.length === 0;
  }

  function orderCard(order) {
    const id = "order-" + order.number;
    const item = el("li", "order order--" + order.status.toLowerCase().replace(/\s+/g, "-"));
    const isOpen = !!openOrders[order.number];

    // The summary row: a button that opens the details
    const row = el("button", "order__row", { type: "button", "aria-expanded": String(isOpen), "aria-controls": id });
    row.append(
      text("span", "order__number", order.number),
      text("span", "order__jacket", order.jacket),
      text("span", "order__name", order.name),
      text("span", "order__date", formatDate(order.placedAt)),
      text("span", "order__pill", order.status)
    );
    row.addEventListener("click", function () {
      openOrders[order.number] = !openOrders[order.number];
      render();
      const again = document.querySelector("[aria-controls='" + id + "']");
      if (again) again.focus();
    });

    const detail = el("div", "order__detail", { id: id });
    detail.hidden = !isOpen;

    // Measurements
    const sizes = el("div", "order__block");
    sizes.appendChild(text("h3", "order__heading", "Measurements (" + (order.unit === "cm" ? "cm" : "inches") + ")"));
    const list = el("dl", "order__measures");
    [{ label: "Fit", value: order.fit, unit: "" }].concat(order.measurements.map(function (m) {
      return { label: m.label, value: m.value, unit: " " + order.unit };
    })).forEach(function (m) {
      const pair = el("div", "order__measure");
      pair.append(text("dt", "", m.label), text("dd", "", (m.value || "—") + (m.value ? m.unit : "")));
      list.appendChild(pair);
    });
    sizes.appendChild(list);

    // Customer
    const who = el("div", "order__block");
    who.appendChild(text("h3", "order__heading", "Customer"));
    who.appendChild(text("p", "order__line", order.name));
    if (order.email) {
      const mail = el("a", "order__mail", { href: "mailto:" + order.email + "?subject=" + encodeURIComponent("Your Peller order " + order.number) });
      mail.textContent = order.email;
      const line = el("p", "order__line");
      line.appendChild(mail);
      who.appendChild(line);
    } else {
      who.appendChild(text("p", "order__line order__muted", "No email given (sent by Instagram)"));
    }
    who.appendChild(text("p", "order__line order__muted",
      order.jacket + (order.price !== null ? " · " + formatPrice(order.price) + " shown" : "")));
    who.appendChild(text("p", "order__line order__muted", "Placed " + formatDate(order.placedAt)));

    // Notes
    const notes = el("div", "order__block");
    notes.appendChild(text("h3", "order__heading", "Notes"));
    notes.appendChild(text("p", "order__line" + (order.notes ? "" : " order__muted"), order.notes || "None"));

    // Status
    const statusBlock = el("div", "order__block");
    const selectId = id + "-status";
    const label = text("label", "order__heading", "Status");
    label.setAttribute("for", selectId);
    const select = el("select", "admin__input order__select", { id: selectId });
    STATUSES.forEach(function (status) {
      const option = el("option", "", { value: status });
      option.textContent = status;
      if (status === order.status) option.selected = true;
      select.appendChild(option);
    });
    select.addEventListener("change", function () { changeStatus(order, select.value, select); });
    statusBlock.append(label, select);

    detail.append(sizes, who, notes, statusBlock);
    item.append(row, detail);
    return item;
  }

  /* Export --------------------------------------------------------------- */

  function csvCell(value) {
    let cell = String(value == null ? "" : value);
    if (/^[=+\-@]/.test(cell)) cell = "'" + cell;   // don't let Excel run it as a formula
    return '"' + cell.replace(/"/g, '""') + '"';
  }

  function exportCsv() {
    const labels = [];
    orders.forEach(function (o) {
      o.measurements.forEach(function (m) { if (labels.indexOf(m.label) === -1) labels.push(m.label); });
    });
    const header = ["Order", "Placed", "Status", "Jacket", "Price", "Fit", "Unit"]
      .concat(labels, ["Notes", "Name", "Email"]);
    const rows = orders.map(function (o) {
      const byLabel = {};
      o.measurements.forEach(function (m) { byLabel[m.label] = m.value; });
      return [o.number, o.placedAt, o.status, o.jacket, o.price === null ? "" : o.price, o.fit, o.unit]
        .concat(labels.map(function (l) { return byLabel[l] || ""; }), [o.notes, o.name, o.email]);
    });
    const csv = [header].concat(rows).map(function (r) { return r.map(csvCell).join(","); }).join("\r\n");

    const link = el("a", "", {
      href: URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" })),
      download: "peller-orders-" + new Date().toISOString().slice(0, 10) + ".csv"
    });
    document.body.appendChild(link);
    link.click();
    setTimeout(function () { URL.revokeObjectURL(link.href); link.remove(); }, 0);
    setStatusLine("Exported " + orders.length + (orders.length === 1 ? " order." : " orders."));
  }

  /* Signing in (order sheet only) ------------------------------------- */

  function showBoard() {
    ui.signin.hidden = true;
    ui.board.hidden = false;
    ui.signout.hidden = !ORDERS_URL;
  }

  function showSignin(message) {
    ui.board.hidden = true;
    ui.signout.hidden = true;
    ui.signin.hidden = false;
    ui.signinError.textContent = message || "";
    ui.key.focus();
  }

  function signIn(event) {
    event.preventDefault();
    const key = ui.key.value.trim();
    if (!key) { ui.signinError.textContent = "Enter the admin key."; ui.key.focus(); return; }
    adminKey = key;
    ui.signinButton.disabled = true;
    ui.signinError.textContent = "";
    loadOrders().then(function () {
      try { window.sessionStorage.setItem(ADMIN_KEY_STORE, key); } catch (e) { /* not remembered */ }
      ui.key.value = "";
      showBoard();
    }, function (error) {
      adminKey = "";
      ui.signinError.textContent = error.message === "Wrong admin key"
        ? "That admin key isn't right."
        : "Couldn't reach the order sheet (" + error.message + "). Check shop.ordersUrl in content.js.";
    }).then(function () { ui.signinButton.disabled = false; });
  }

  function signOut() {
    adminKey = "";
    orders = [];
    try { window.sessionStorage.removeItem(ADMIN_KEY_STORE); } catch (e) { /* nothing stored */ }
    showSignin("");
  }

  /* Start ---------------------------------------------------------------- */

  function start() {
    const q = function (s) { return document.querySelector(s); };
    ui = {
      mode: q("[data-mode]"), signin: q("[data-signin]"), key: q("[data-key]"),
      signinButton: q("[data-signin-button]"), signinError: q("[data-signin-error]"),
      signout: q("[data-signout]"), board: q("[data-board]"),
      filters: q("[data-filters]"), search: q("[data-search]"), status: q("[data-status]"),
      list: q("[data-list]"), empty: q("[data-empty]"), clear: q("[data-clear]")
    };

    // Filter buttons: real radio buttons, like the size buttons on the shop
    FILTERS.forEach(function (name) {
      const option = el("label", "size");
      const input = el("input", "", { type: "radio", name: "admin-filter", value: name });
      if (name === filter) input.checked = true;
      input.addEventListener("change", function () { filter = name; render(); });
      option.append(input, text("span", "size__face", name));
      ui.filters.appendChild(option);
    });

    ui.search.addEventListener("input", function () {
      query = ui.search.value.trim().toLowerCase();
      render();
    });
    q("[data-refresh]").addEventListener("click", function () {
      loadOrders().then(function () {
        if (!ORDERS_URL) setStatusLine("Updated.");
      }, function (error) { setStatusLine("Couldn't refresh: " + error.message + "."); });
    });
    q("[data-export]").addEventListener("click", exportCsv);
    ui.signin.addEventListener("submit", signIn);
    ui.signout.addEventListener("click", signOut);

    if (!ORDERS_URL) {
      // Demo mode: no sign-in, orders from this browser only
      ui.mode.hidden = false;
      ui.mode.textContent = "Demo mode. No order sheet is connected yet (shop.ordersUrl in content.js is empty), " +
        "so this page only shows orders placed in this browser. The README explains how to connect " +
        "Peller's Google Sheet so every order shows up here.";
      ui.clear.addEventListener("click", function () {
        if (!window.confirm("Delete all demo orders saved in this browser? This can't be undone.")) return;
        try { window.localStorage.removeItem(DEMO_KEY); } catch (e) { /* nothing stored */ }
        loadOrders();
        setStatusLine("Demo orders deleted.");
      });
      // An order placed in another tab shows up here straight away
      window.addEventListener("storage", function (event) {
        if (event.key === DEMO_KEY) loadOrders();
      });
      showBoard();
      loadOrders();
      return;
    }

    // Order sheet connected: reuse the key from earlier in this tab, if any
    let saved = "";
    try { saved = window.sessionStorage.getItem(ADMIN_KEY_STORE) || ""; } catch (e) { saved = ""; }
    if (!saved) { showSignin(""); return; }
    adminKey = saved;
    showBoard();
    loadOrders().catch(function (error) {
      signOut();
      ui.signinError.textContent = error.message === "Wrong admin key"
        ? "Sign in again." : "Couldn't reach the order sheet (" + error.message + ").";
    });
  }

  document.addEventListener("DOMContentLoaded", start);
})();
