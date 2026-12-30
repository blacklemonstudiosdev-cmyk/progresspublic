(function () {
  var app = document.getElementById("app");
  var products = [];
  var tab = "updates";
  var currentId = null;
  var loadedFonts = {};

  function loadFont(name) {
    if (!name || name === "Space Grotesk" || loadedFonts[name]) return;
    loadedFonts[name] = true;
    var l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=" + encodeURIComponent(name).replace(/%20/g, "+") + "&display=swap";
    document.head.appendChild(l);
  }

  function el(tag, props) {
    var n = document.createElement(tag);
    props = props || {};
    Object.keys(props).forEach(function (k) {
      var v = props[k];
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k === "style") n.style.cssText = v;
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), v);
      else if (v != null && v !== false) n.setAttribute(k, v);
    });
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null || c === false) continue;
      n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    }
    return n;
  }

  function colour(c) { return /^#[0-9a-f]{3,8}$/i.test(c || "") ? c : "#ffffff"; }
  function pct(p) { p = Math.round(Number(p) || 0); return Math.max(0, Math.min(100, p)); }
  function fontStack(f) { return '"' + String(f || "Space Grotesk").replace(/"/g, "") + '", "Space Grotesk", sans-serif'; }

  function bar(p, accent) {
    var fill = el("div", { class: "fill", style: "background:" + colour(accent) });
    var b = el("div", { class: "bar", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(pct(p)) }, fill);
    requestAnimationFrame(function () { requestAnimationFrame(function () { fill.style.width = pct(p) + "%"; }); });
    return b;
  }

  function fmtDate(d) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d || "")) return "";
    var dt = new Date(d + "T00:00:00");
    return dt.toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" });
  }

  function renderList() {
    app.innerHTML = "";
    app.appendChild(el("h1", { class: "page-title", text: "Coming soon" }));
    app.appendChild(el("p", { class: "lede", text: "What we're building next, and how far along it is." }));
    if (!products.length) {
      app.appendChild(el("div", { class: "empty", text: "Projects will appear here soon." }));
      return;
    }
    products.forEach(function (p) {
      loadFont(p.font);
      var card = el("a", { class: "card", href: "#/p/" + encodeURIComponent(p.id) },
        el("div", { class: "card-top" },
          el("div", { class: "card-name", style: "color:" + colour(p.accent) + ";font-family:" + fontStack(p.font), text: p.name || "Untitled" }),
          el("div", { class: "pct", text: pct(p.percent) + "%" })
        ),
        bar(p.percent, p.accent)
      );
      app.appendChild(card);
    });
  }

  function renderProduct(p) {
    loadFont(p.font);
    app.innerHTML = "";
    app.appendChild(el("a", { class: "back", href: "#/", text: "\u2190 All projects" }));
    app.appendChild(el("h1", { class: "product-title", style: "color:" + colour(p.accent) + ";font-family:" + fontStack(p.font), text: p.name || "Untitled" }));
    app.appendChild(el("div", { class: "product-progress" }, bar(p.percent, p.accent), el("div", { class: "pct", text: pct(p.percent) + "%" })));

    var panel = el("div", { class: "panel" });
    var tabs = el("div", { class: "tabs", role: "tablist" });
    function mkTab(id, label) {
      return el("button", {
        class: "tab" + (tab === id ? " active" : ""), role: "tab", "aria-selected": String(tab === id),
        onclick: function () { tab = id; renderProduct(p); }
      }, label);
    }
    tabs.appendChild(mkTab("updates", "Updates"));
    tabs.appendChild(mkTab("images", "Images"));
    app.appendChild(tabs);
    app.appendChild(panel);

    if (tab === "updates") renderUpdates(panel, p); else renderImages(panel, p);
    window.scrollTo(0, 0);
  }

  function renderUpdates(panel, p) {
    var ups = (p.updates || []).filter(function (u) { return u.text && u.text.trim(); });
    if (!ups.length) { panel.appendChild(el("div", { class: "empty", text: "No updates yet." })); return; }
    ups.forEach(function (u) {
      var box = el("article", { class: "update" });
      var d = fmtDate(u.date);
      if (d) box.appendChild(el("div", { class: "update-date", text: d }));
      u.text.split(/\n{2,}/).forEach(function (para) {
        if (para.trim()) box.appendChild(el("p", { text: para.trim() }));
      });
      panel.appendChild(box);
    });
  }

  function renderImages(panel, p) {
    var imgs = p.images || [];
    if (!imgs.length) { panel.appendChild(el("div", { class: "empty", text: "No images yet." })); return; }
    var grid = el("div", { class: "grid" });
    imgs.forEach(function (im, i) {
      var fig = el("figure", { class: "thumb", onclick: function () { openLightbox(imgs, i); } },
        el("img", { src: im.path, alt: im.caption || "", loading: "lazy" }),
        im.caption ? el("figcaption", { text: im.caption }) : null
      );
      grid.appendChild(fig);
    });
    panel.appendChild(grid);
  }

  function openLightbox(imgs, start) {
    var i = start;
    var img = el("img", { alt: "" });
    var cap = el("div", { class: "cap" });
    var box = el("div", { class: "lightbox", role: "dialog", "aria-modal": "true" });
    function show() {
      img.src = imgs[i].path;
      img.alt = imgs[i].caption || "";
      cap.textContent = imgs[i].caption || "";
    }
    function step(d) { i = (i + d + imgs.length) % imgs.length; show(); }
    function close() { document.removeEventListener("keydown", onKey); box.remove(); }
    function onKey(e) {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "ArrowRight") step(1);
    }
    box.appendChild(el("button", { class: "lb-btn lb-close", "aria-label": "Close", onclick: close }, "\u2715"));
    if (imgs.length > 1) {
      box.appendChild(el("button", { class: "lb-btn lb-prev", "aria-label": "Previous", onclick: function (e) { e.stopPropagation(); step(-1); } }, "\u2190"));
      box.appendChild(el("button", { class: "lb-btn lb-next", "aria-label": "Next", onclick: function (e) { e.stopPropagation(); step(1); } }, "\u2192"));
    }
    box.appendChild(img);
    box.appendChild(cap);
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    document.addEventListener("keydown", onKey);
    show();
    document.body.appendChild(box);
  }

  function route() {
    var m = location.hash.match(/^#\/p\/(.+)$/);
    if (m) {
      var id = decodeURIComponent(m[1]);
      var p = products.filter(function (x) { return x.id === id; })[0];
      if (p) {
        if (currentId !== id) tab = "updates";
        currentId = id;
        renderProduct(p);
        return;
      }
    }
    currentId = null;
    renderList();
    window.scrollTo(0, 0);
  }

  function load() {
    app.appendChild(el("p", { class: "lede", text: "Loading\u2026" }));
    fetch("data.json?t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (d) { products = Array.isArray(d.products) ? d.products : []; route(); })
      .catch(function () {
        app.innerHTML = "";
        app.appendChild(el("div", { class: "empty", text: "Couldn't load project progress right now. Please try again shortly." }));
      });
  }

  window.addEventListener("hashchange", route);
  load();
})();
