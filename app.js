/* ==========================================================================
   Kei Madison | app.js : fills every page from data.js.
   Built by SAP Development Solutions, LLC.
   Only verified facts show unless data.js has showUnconfirmed: true.
   ========================================================================== */
(function () {
  "use strict";
  var C = window.KEI || {}, A = window.KAPI, esc = A ? A.esc : function (s) { return String(s); };
  var SHOW_ALL = C.showUnconfirmed === true;
  var NEWTAB = '<span class="sr-only"> (opens in a new tab)</span>';
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function shown(item) { return item && (item.verified === true || SHOW_ALL); }
  var ERA = { prep: "Prep & College", pro: "NBA & US Pro", intl: "International", community: "Community" };

  // "Verified" line with links to each source
  function sourceLinks(ids) {
    var list = (ids || []).map(function (id) { return C.sources && C.sources[id]; }).filter(Boolean);
    if (!list.length) return '<div class="src"><span class="tag unconfirmed">Awaiting confirmation</span></div>';
    var linked = list.filter(function (s) { return s.url; });
    return '<div class="src"><span class="ok">&#10003; ' + (linked.length ? "Verified" : "Confirmed firsthand") + "</span>" + linked.map(function (s) {
      return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.org) + NEWTAB + "</a>";
    }).join("") + (linked.length && linked.length < list.length ? "<span>+ confirmed firsthand</span>" : "") + "</div>";
  }

  /* ---- header: mobile menu + current page ---- */
  var tog = $("[data-nav-toggle]"), nav = $("[data-nav]");
  if (tog && nav) tog.addEventListener("click", function () {
    var open = nav.classList.toggle("open"); tog.setAttribute("aria-expanded", open ? "true" : "false");
  });
  var here = (location.pathname.split("/").pop() || "index.html");
  $$("[data-nav] a").forEach(function (a) { if (a.getAttribute("href").replace("./", "") === here) a.setAttribute("aria-current", "page"); });
  $$("[data-year]").forEach(function (e) { e.textContent = new Date().getFullYear(); });
  $$("[data-name]").forEach(function (e) { e.textContent = C.name || ""; });
  $$("[data-summary]").forEach(function (e) { e.textContent = C.summary || ""; });
  $$("[data-builder-link]").forEach(function (a) { if (C.builder) a.href = C.builder.url; });

  /* ---- home: stats ---- */
  var st = $("[data-stats]");
  if (st) st.innerHTML = (C.stats || []).filter(shown).map(function (s) {
    return '<li class="stat"><span class="big">' + esc(s.big) + '</span><span class="label">' + esc(s.label) + "</span><p>" + esc(s.detail) + "</p>" + sourceLinks(s.sources) + "</li>";
  }).join("");

  /* ---- home: pillars ---- */
  var pl = $("[data-pillars]");
  if (pl) pl.innerHTML = (C.pillars || []).map(function (p) {
    return '<li class="pillar"><h3>' + esc(p.title) + "</h3><p>" + esc(p.text) + "</p></li>";
  }).join("");

  /* ---- quote: only when Kei has approved it ---- */
  var q = $("[data-quote]");
  if (q && shown(C.quote)) {
    q.hidden = false;
    q.innerHTML = "<p>&ldquo;" + esc(C.quote.text) + "&rdquo;</p><cite>— " + esc(C.name) + "</cite>" + (C.quote.verified ? "" : ' <span class="tag unconfirmed">Draft</span>');
  }

  /* ---- journey: timeline + filters ---- */
  var tl = $("[data-timeline]");
  if (tl) {
    var items = (C.timeline || []).filter(shown);
    tl.innerHTML = items.map(function (t) {
      var pic = t.photo && /^[a-z0-9._-]+\.jpg$/.test(t.photo) ? '<img class="tl-pic" src="./' + esc(t.photo) + '" alt="" loading="lazy" decoding="async">' : "";
      return '<li class="tl' + (pic ? " has-pic" : "") + '" data-era="' + esc(t.era) + '">' + pic + '<div><span class="tag ' + esc(t.era) + '">' + esc(ERA[t.era] || t.era) + '</span><span class="when">' + esc(t.when) + "</span><h3>" + esc(t.title) + "</h3><p>" + esc(t.text) + "</p>" + sourceLinks(t.sources) + "</div></li>";
    }).join("");
    var count = $("[data-pending-count]"), pend = (C.timeline || []).filter(function (t) { return !t.verified; }).length;
    if (count) count.textContent = SHOW_ALL ? "Preview mode: unconfirmed items are showing." : "";
    if (count && !SHOW_ALL && pend) count.textContent = "More milestones will appear once Kei confirms them.";
    $$("[data-filter]").forEach(function (b, i, all) {
      b.addEventListener("click", function () {
        var f = b.getAttribute("data-filter");
        all.forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        $$("li", tl).forEach(function (li) { li.hidden = f !== "all" && li.getAttribute("data-era") !== f; });
      });
    });
  }

  /* ---- press: verified records + more press ---- */
  function linkCard(o, extra) {
    return '<li><a class="link-card" href="' + esc(o.url) + '" target="_blank" rel="noopener"><span class="org">' + esc(o.org) + (o.date ? " · " + esc(o.date) : "") + (extra || "") + "</span><h3>" + esc(o.title) + "</h3>" + (o.note ? "<p>" + esc(o.note) + "</p>" : "") + '<span class="go">Open source &rarr;' + NEWTAB + "</span></a></li>";
  }
  var pr = $("[data-press]");
  if (pr) pr.innerHTML = Object.keys(C.sources || {}).filter(function (k) { return C.sources[k].url; }).map(function (k) { return linkCard(C.sources[k], '<span class="badge ok">&#10003; Checked</span>'); }).join("");
  var mp = $("[data-more-press]");
  if (mp) mp.innerHTML = (C.morePress || []).map(function (o) { return linkCard(o, o.checked ? '<span class="badge ok">&#10003; Checked</span>' : ""); }).join("");

  /* ---- media: archive links ---- */
  var ar = $("[data-archives]");
  if (ar) ar.innerHTML = (C.archives || []).map(function (o) {
    return linkCard({ org: o.org, date: o.kind, title: o.title, url: o.url }, o.checked ? '<span class="badge ok">&#10003; Checked</span>' : "");
  }).join("");

  /* ---- photos from the database (hero portrait + gallery) ---- */
  var gal = $("[data-gallery]"), hero = $("[data-hero-photo]");
  var BUILT = (C.photos || []).filter(function (p) { return /^[a-z0-9._-]+\.(jpg|jpeg|png|webp)$/.test(p.src || ""); })
    .map(function (p) { return { url: "./" + p.src, title: p.title, caption: p.caption, alt: p.alt, credit: p.credit }; });
  if (gal || hero) {
    (A ? A.photos() : Promise.resolve([])).catch(function () { return []; }).then(function (dbList) {
      var db = (dbList || []).map(function (p) { return { url: A.photoUrl(p.path), title: p.title, caption: p.caption, alt: p.alt, credit: p.credit, is_hero: p.is_hero }; });
      var list = BUILT.concat(db);
      var heroPic = list.filter(function (p) { return p.is_hero; })[0];
      if (hero && heroPic) {
        hero.innerHTML = '<img src="' + esc(heroPic.url) + '" alt="' + esc(heroPic.alt || C.name) + '">';
      }
      if (!gal) return;
      if (!list.length) return;
      gal.innerHTML = list.map(function (p, i) {
        return '<li><figure><button type="button" data-open="' + i + '" aria-label="Open photo: ' + esc(p.title) + '"><img src="' + esc(p.url) + '" alt="' + esc(p.alt || p.title) + '" loading="lazy" decoding="async"></button><figcaption><b>' + esc(p.title) + "</b>" + (p.caption ? esc(p.caption) : "") + (p.credit ? "<br><small>Photo: " + esc(p.credit) + "</small>" : "") + "</figcaption></figure></li>";
      }).join("");
      gal.addEventListener("click", function (e) {
        var b = e.target.closest("[data-open]"); if (!b) return;
        var p = list[+b.getAttribute("data-open")], box = document.createElement("div");
        box.className = "lightbox"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", p.title);
        box.innerHTML = '<div><img src="' + esc(p.url) + '" alt="' + esc(p.alt || p.title) + '"><p>' + esc(p.title) + (p.caption ? " · " + esc(p.caption) : "") + '</p></div><button class="btn btn-gold btn-sm" type="button">Close</button>';
        function close() { box.remove(); document.removeEventListener("keydown", key); b.focus(); }
        function key(ev) { if (ev.key === "Escape") close(); }
        box.addEventListener("click", function (ev) { if (ev.target === box || ev.target.tagName === "BUTTON") close(); });
        document.addEventListener("keydown", key);
        document.body.appendChild(box); $("button", box).focus();
      });
    });
  }

  /* ---- contact form ---- */
  var form = $("[data-inquiry]");
  if (form) {
    var sel = $("[name=kind]", form);
    if (sel) sel.innerHTML = '<option value="">Choose one</option>' + (C.inquiryTypes || []).map(function (t) { return "<option>" + esc(t) + "</option>"; }).join("");
    var out = $("[data-form-status]");
    function say(cls, msg) { out.hidden = false; out.className = "status " + cls; out.textContent = msg; }
    if (!A || !A.ready) {
      say("info", "Online inquiries open soon. " + (C.publicEmail ? "For now, email " + C.publicEmail + "." : "Check back shortly."));
      $$("input, select, textarea, button", form).forEach(function (el) { el.disabled = true; });
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var d = new FormData(form), btn = $("button[type=submit]", form);
      if (d.get("website")) return say("ok", "Thanks! Your message was sent.");   // spam trap
      btn.disabled = true; btn.textContent = "Sending…";
      A.inquire({ p_name: d.get("name"), p_email: d.get("email"), p_phone: d.get("phone") || "", p_org: d.get("org") || "", p_kind: d.get("kind"), p_message: d.get("message") })
        .then(function () { form.reset(); say("ok", "Thanks! Your message was sent. Kei's team will reply by email."); })
        .catch(function (err) { say("err", err.message); })
        .then(function () { btn.disabled = false; btn.textContent = "Send inquiry"; });
    });
  }
})();
