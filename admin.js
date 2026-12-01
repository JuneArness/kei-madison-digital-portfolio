/* ==========================================================================
   Kei Madison | admin.js : the Admin page.
   Sign in -> Photos (upload, edit, reorder, set the home-page portrait, hide,
   delete) and Inquiries (read, mark handled, delete).
   Only logins listed in public.admins can do any of this; the database checks
   every action, so hiding buttons here is for convenience, not security.
   Built by SAP Development Solutions, LLC.
   ========================================================================== */
(function () {
  "use strict";
  var A = window.KAPI, esc = A.esc;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function status(el, cls, msg) { el.hidden = !msg; el.className = "status " + cls; el.textContent = msg || ""; }
  var flashEl = $("[data-flash]");
  function flash(msg, bad) { status(flashEl, bad ? "err" : "ok", msg); clearTimeout(flash.t); flash.t = setTimeout(function () { flashEl.hidden = true; }, 5000); }
  function fail(e) { flash(e.message || String(e), true); }

  var gate = $("[data-gate]"), app = $("[data-app]"), off = $("[data-offline]");
  if (!A.ready) { off.hidden = false; gate.hidden = true; return; }

  /* ---------- sign in ---------- */
  function boot() {
    A.auth.session().then(function (s) {
      if (!s) { gate.hidden = false; app.hidden = true; return; }
      return A.rpc("admin_me").then(function () {
        gate.hidden = true; app.hidden = false;
        $("[data-who]").textContent = s.user.email;
        loadPhotos(); loadInquiries();
      }).catch(function (e) { gate.hidden = false; app.hidden = true; status($("[data-login-status]"), "err", e.message); A.auth.signOut(); });
    });
  }
  $("[data-login]").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target, st = $("[data-login-status]"), b = $("button[type=submit]", f);
    b.disabled = true; status(st, "info", "Signing in…");
    A.auth.signIn(f.email.value.trim(), f.password.value).then(function () { status(st, "", ""); boot(); })
      .catch(function (err) { status(st, "err", err.message); }).then(function () { b.disabled = false; });
  });
  $("[data-reset]").addEventListener("click", function () {
    var em = $("[data-login] [name=email]").value.trim(), st = $("[data-login-status]");
    if (!em) return status(st, "err", "Type your email first, then tap “Forgot password”.");
    A.auth.reset(em).then(function () { status(st, "ok", "If that email has an account, a reset link is on its way."); }).catch(function (e) { status(st, "err", e.message); });
  });
  $("[data-signout]").addEventListener("click", function () { A.auth.signOut().then(function () { location.reload(); }); });

  /* ---------- tabs ---------- */
  $$("[data-tab]").forEach(function (b) {
    b.addEventListener("click", function () {
      $$("[data-tab]").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      $$("[data-panel]").forEach(function (p) { p.hidden = p.getAttribute("data-panel") !== b.getAttribute("data-tab"); });
    });
  });

  /* ---------- photos ---------- */
  var PH = [];
  function loadPhotos() {
    return A.rpc("admin_list_photos").then(function (list) { PH = list || []; drawPhotos(); }).catch(fail);
  }
  function drawPhotos() {
    var box = $("[data-photos]");
    if (!PH.length) { box.innerHTML = '<li class="empty">No photos yet. Add the first one above.</li>'; return; }
    box.innerHTML = PH.map(function (p, i) {
      return '<li class="admin-item" data-id="' + p.id + '"><img src="' + esc(A.photoUrl(p.path)) + '" alt="" loading="lazy">' +
        "<div><b>" + esc(p.title) + "</b>" + (p.is_hero ? ' <span class="badge ok">Home portrait</span>' : "") + (p.published ? "" : ' <span class="badge wait">Hidden</span>') +
        '<div class="fine">' + esc(p.caption || "No caption") + (p.credit ? " · Photo: " + esc(p.credit) : "") + "</div></div>" +
        '<div class="acts">' +
        '<button class="btn btn-line btn-sm" type="button" data-act="up"' + (i === 0 ? " disabled" : "") + ' aria-label="Move ' + esc(p.title) + ' up">&uarr;</button>' +
        '<button class="btn btn-line btn-sm" type="button" data-act="down"' + (i === PH.length - 1 ? " disabled" : "") + ' aria-label="Move ' + esc(p.title) + ' down">&darr;</button>' +
        '<button class="btn btn-line btn-sm" type="button" data-act="edit">Edit</button>' +
        (p.is_hero ? "" : '<button class="btn btn-line btn-sm" type="button" data-act="hero">Use as portrait</button>') +
        '<button class="btn btn-line btn-sm" type="button" data-act="toggle">' + (p.published ? "Hide" : "Show") + "</button>" +
        '<button class="btn btn-danger btn-sm" type="button" data-act="del">Delete</button></div></li>';
    }).join("");
  }
  $("[data-photos]").addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]"); if (!b) return;
    var li = b.closest("[data-id]"), id = li.getAttribute("data-id"), p = PH.filter(function (x) { return x.id === id; })[0], act = b.getAttribute("data-act");
    if (!p) return;
    if (act === "up" || act === "down") return A.rpc("admin_move_photo", { p_id: id, p_dir: act === "up" ? -1 : 1 }).then(loadPhotos).catch(fail);
    if (act === "hero") return A.rpc("admin_set_hero", { p_id: id }).then(loadPhotos).then(function () { flash("Home-page portrait updated."); }).catch(fail);
    if (act === "toggle") return A.rpc("admin_update_photo", { p_id: id, p_title: p.title, p_caption: p.caption, p_alt: p.alt, p_credit: p.credit, p_published: !p.published }).then(loadPhotos).catch(fail);
    if (act === "del") {
      if (!confirm("Delete “" + p.title + "” for good?")) return;
      return A.rpc("admin_delete_photo", { p_id: id }).then(A.removeFile).then(loadPhotos).then(function () { flash("Photo deleted."); }).catch(fail);
    }
    if (act === "edit") {
      var f = $("[data-photo-form]");
      f.hidden = false; f.setAttribute("data-editing", id);
      f.ptitle.value = p.title; f.caption.value = p.caption; f.alt.value = p.alt; f.credit.value = p.credit;
      $("[data-file-row]").hidden = true; $("[data-rights-row]").hidden = true;
      $("[data-photo-form-h]").textContent = "Edit photo"; f.ptitle.focus();
    }
  });
  $("[data-new-photo]").addEventListener("click", function () {
    var f = $("[data-photo-form]"); f.reset(); f.hidden = false; f.removeAttribute("data-editing");
    $("[data-file-row]").hidden = false; $("[data-rights-row]").hidden = false;
    $("[data-photo-form-h]").textContent = "Add a photo"; f.file.focus();
  });
  $("[data-cancel-photo]").addEventListener("click", function () { $("[data-photo-form]").hidden = true; });
  $("[data-photo-form]").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target, id = f.getAttribute("data-editing"), b = $("button[type=submit]", f), st = $("[data-photo-status]");
    var meta = { p_title: f.ptitle.value.trim(), p_caption: f.caption.value.trim(), p_alt: f.alt.value.trim(), p_credit: f.credit.value.trim() };
    if (!meta.p_title) return status(st, "err", "Give the photo a title.");
    b.disabled = true;
    var job;
    if (id) {
      var p = PH.filter(function (x) { return x.id === id; })[0];
      meta.p_id = id; meta.p_published = p ? p.published : true;
      job = A.rpc("admin_update_photo", meta);
    } else {
      var file = f.file.files[0];
      if (!file) { b.disabled = false; return status(st, "err", "Choose a photo first."); }
      if (!f.rights.checked) { b.disabled = false; return status(st, "err", "Confirm Kei owns this photo or has permission to post it."); }
      status(st, "info", "Uploading…");
      job = A.upload(file).then(function (path) {
        meta.p_path = path; meta.p_rights_ok = true;
        return A.rpc("admin_add_photo", meta).catch(function (err) { return A.removeFile(path).then(function () { throw err; }); });
      });
    }
    job.then(function () { f.hidden = true; status(st, "", ""); flash(id ? "Photo saved." : "Photo added. It's live on the Media page."); return loadPhotos(); })
      .catch(function (err) { status(st, "err", err.message); }).then(function () { b.disabled = false; });
  });

  /* ---------- inquiries ---------- */
  var INQ = [];
  function loadInquiries() {
    return A.rpc("admin_list_inquiries").then(function (list) { INQ = list || []; drawInquiries(); }).catch(fail);
  }
  function drawInquiries() {
    var box = $("[data-inquiries]"), open = INQ.filter(function (q) { return !q.handled; }).length;
    $("[data-inq-count]").textContent = open ? " (" + open + " new)" : "";
    if (!INQ.length) { box.innerHTML = '<li class="empty">No inquiries yet.</li>'; return; }
    box.innerHTML = INQ.map(function (q) {
      var when = new Date(q.created_at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
      return '<li class="inq" data-id="' + q.id + '"><h3>' + esc(q.name) + (q.handled ? ' <span class="badge wait">Handled</span>' : ' <span class="badge ok">New</span>') + "</h3>" +
        '<div class="meta">' + esc(q.kind) + " · " + esc(when) + (q.org ? " · " + esc(q.org) : "") + "</div>" +
        "<p>" + esc(q.message) + "</p>" +
        '<div class="acts" style="display:flex;flex-wrap:wrap;gap:.4rem">' +
        '<a class="btn btn-dark btn-sm" href="mailto:' + esc(q.email) + "?subject=" + encodeURIComponent("Re: " + q.kind) + '">Reply to ' + esc(q.email) + "</a>" +
        (q.phone ? '<a class="btn btn-line btn-sm" href="tel:' + esc(q.phone.replace(/[^0-9+]/g, "")) + '">Call ' + esc(q.phone) + "</a>" : "") +
        '<button class="btn btn-line btn-sm" type="button" data-q="mark">' + (q.handled ? "Mark as new" : "Mark handled") + "</button>" +
        '<button class="btn btn-danger btn-sm" type="button" data-q="del">Delete</button></div></li>';
    }).join("");
  }
  $("[data-inquiries]").addEventListener("click", function (e) {
    var b = e.target.closest("[data-q]"); if (!b) return;
    var id = b.closest("[data-id]").getAttribute("data-id"), q = INQ.filter(function (x) { return x.id === id; })[0];
    if (b.getAttribute("data-q") === "mark") return A.rpc("admin_mark_inquiry", { p_id: id, p_handled: !q.handled }).then(loadInquiries).catch(fail);
    if (confirm("Delete this inquiry from " + q.name + "?")) A.rpc("admin_delete_inquiry", { p_id: id }).then(loadInquiries).catch(fail);
  });

  boot();
})();
