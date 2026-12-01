/* ==========================================================================
   Kei Madison | kei-api.js : the only file that talks to Supabase
   (photo gallery, contact form, Admin). You shouldn't need to edit it.
   Connection settings live in data.js (supabaseUrl, supabaseKey).
   Built by SAP Development Solutions, LLC.
   ========================================================================== */
window.KAPI = (function () {
  "use strict";
  var C = window.KEI || {};
  var ready = !!(C.supabaseUrl && C.supabaseKey && window.supabase);
  var sb = ready ? window.supabase.createClient(C.supabaseUrl, C.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }) : null;
  var BUCKET = "kei-photos";
  var FRIENDLY = [
    [/invalid login credentials/i, "That email and password don’t match."],
    [/failed to fetch|networkerror|load failed/i, "Can’t reach the server right now. Check your connection and try again."],
    [/payload too large|maximum allowed size|too large/i, "That photo is too large (10 MB max)."],
    [/mime type|invalid_mime|not supported/i, "Please use JPG, PNG or WebP photos."],
    [/rate limit|too many/i, "Too many attempts. Please wait a minute and try again."]
  ];
  // Database functions raise errors as "CODE|Message for people". Split them.
  function wrap(e) {
    var m = (e && (e.message || e.msg || e.error_description || e.error)) || String(e);
    var bar = m.indexOf("|"), out = new Error(bar > 0 && bar < 24 ? m.slice(bar + 1) : m);
    out.code = bar > 0 && bar < 24 ? m.slice(0, bar) : "";
    if (!out.code) for (var i = 0; i < FRIENDLY.length; i++) if (FRIENDLY[i][0].test(m)) { out.message = FRIENDLY[i][1]; break; }
    return out;
  }
  function rpc(fn, args) {
    if (!sb) return Promise.reject(wrap("NOT_CONNECTED|The website isn’t connected to its database yet."));
    return sb.rpc(fn, args || {}).then(function (r) { if (r.error) throw wrap(r.error); return r.data; });
  }
  function photoUrl(path) {
    if (!sb || !path) return "";
    return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  }
  // Shrink phone photos in the browser (longest side 2000px) and drop their
  // hidden location data (redrawing to a canvas removes EXIF/GPS).
  function shrink(file) {
    return new Promise(function (resolve, reject) {
      if (!/^image\//.test(file.type)) return reject(wrap("MIME|Please use JPG, PNG or WebP photos."));
      if (!window.createImageBitmap) return resolve(file);
      createImageBitmap(file).then(function (bmp) {
        var s = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
        var c = document.createElement("canvas"); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
        c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
        c.toBlob(function (b) { b ? resolve(b) : reject(wrap("MIME|This photo couldn’t be read. Please use a JPG or PNG.")); }, "image/jpeg", 0.86);
      }).catch(function () { reject(wrap("MIME|This photo couldn’t be opened. Please use a JPG, PNG or WebP.")); });
    });
  }
  function upload(file) {
    if (!sb) return Promise.reject(wrap("NOT_CONNECTED|Not connected."));
    return shrink(file).then(function (blob) {
      var path = "gallery/" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8) + ".jpg";
      return sb.storage.from(BUCKET).upload(path, blob, { contentType: "image/jpeg", upsert: false, cacheControl: "31536000" })
        .then(function (r) { if (r.error) throw wrap(r.error); return path; });
    });
  }
  function removeFile(path) {
    if (!sb || !path) return Promise.resolve();
    return sb.storage.from(BUCKET).remove([path]).then(function () {});
  }
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  return {
    ready: ready, esc: esc, rpc: rpc, photoUrl: photoUrl, upload: upload, removeFile: removeFile,
    photos: function () { return ready ? rpc("list_photos") : Promise.resolve([]); },
    inquire: function (f) { return rpc("submit_inquiry", f); },
    auth: {
      session: function () { return sb ? sb.auth.getSession().then(function (r) { return r.data.session; }) : Promise.resolve(null); },
      signIn: function (email, password) { return sb.auth.signInWithPassword({ email: email, password: password }).then(function (r) { if (r.error) throw wrap(r.error); return r.data.session; }); },
      signOut: function () { return sb ? sb.auth.signOut() : Promise.resolve(); },
      reset: function (email) { return sb.auth.resetPasswordForEmail(email, { redirectTo: location.href.split("#")[0] }).then(function (r) { if (r.error) throw wrap(r.error); }); }
    }
  };
})();
