/* ===== DUKANDAR REFERRAL + NOTIFICATION system load karo ===== */
(function () {
  try {
    ["referral.js", "notify.js"].forEach(function (f) {
      var s = document.createElement("script");
      s.type = "module"; s.src = f;
      document.head.appendChild(s);
    });
  } catch (e) {}
})();

/* ===== UPLOAD DONO JAGAH: har video Cloudinary me bhi aur Cloudflare R2 me bhi save hoti hai (chalti Cloudinary wali hai, R2 backup) ===== */
(function () {
  var R2_UPLOAD = "https://hanli-r2.nazimempire437.workers.dev/upload";
  var X = XMLHttpRequest.prototype, origOpen = X.open, origSend = X.send;

  function note(msg) {
    try {
      var d = document.createElement("div");
      d.textContent = msg;
      d.style.cssText = "position:fixed;top:12px;left:12px;right:12px;z-index:99999;background:#111;color:#fff;padding:10px 12px;border-radius:12px;font:12px/1.4 Arial,sans-serif;word-break:break-word";
      document.body.appendChild(d);
      setTimeout(function () { d.remove(); }, 6000);
    } catch (e) {}
  }
  function parse(t) { try { return JSON.parse(t) || {}; } catch (e) { return {}; } }

  X.open = function (method, url) {
    var a = [].slice.call(arguments);
    this.__cu = null;
    try {
      var u = String(url);
      if (/api\.cloudinary\.com\/.+\/(video|image)\/upload/.test(u)) {
        this.__cu = u;
        this.__kind = /\/image\/upload/.test(u) ? "image" : "video";
      }
    } catch (e) {}
    return origOpen.apply(this, a);
  };

  X.send = function (body) {
    var self = this;
    if (!self.__cu || typeof FormData === "undefined" || !(body instanceof FormData)) return origSend.call(self, body);
    var file = body.get("file");
    if (!file) return origSend.call(self, body);
    var type = (file.type || "").split(";")[0] || (self.__kind === "image" ? "image/jpeg" : "video/mp4");

    var appLoad = self.onload, appErr = self.onerror;
    var r2 = null, r2Done = false, cDone = false, cOk = false, cNet = false, finished = false, timer = null;

    function finish() {
      if (finished || !cDone) return;
      if (!r2Done) {
        if (cOk && !timer) timer = setTimeout(function () { r2Done = true; finish(); }, 15000);
        return;
      }
      finished = true;
      clearTimeout(timer);
      if (cOk) {
        if (!r2) note("R2 backup nahi ban payi, par Cloudinary me video save hai.");
        if (appLoad) appLoad.call(self, {});
        return;
      }
      if (r2) {
        note("Cloudinary me nahi gayi, R2 me save hui.");
        Object.defineProperty(self, "status", { value: 200, configurable: true });
        Object.defineProperty(self, "responseText", { value: r2, configurable: true });
        if (appLoad) appLoad.call(self, {});
        return;
      }
      if (cNet) { if (appErr) appErr.call(self, {}); }
      else if (appLoad) appLoad.call(self, {});
    }

    self.onload = function () {
      cDone = true;
      cOk = self.status >= 200 && self.status < 300 && !!parse(self.responseText).secure_url;
      finish();
    };
    self.onerror = function () { cDone = true; cOk = false; cNet = true; finish(); };

    try {
      var r = new XMLHttpRequest();
      r.open("POST", R2_UPLOAD);
      r.setRequestHeader("Content-Type", type);
      r.onload = function () {
        if (r.status >= 200 && r.status < 300 && parse(r.responseText).secure_url) r2 = r.responseText;
        r2Done = true; finish();
      };
      r.onerror = function () { r2Done = true; finish(); };
      r.send(file);
    } catch (e) { r2Done = true; }

    origSend.call(self, body);
  };
})();

/* Hanli Reel PWA: manifest + service worker + Install button (Android) + guide (iPhone) */
(function () {
  var head = document.head;

  /* manifest + iPhone icon */
  function addLink(rel, href) {
    if (document.querySelector('link[rel="' + rel + '"]')) return;
    var l = document.createElement("link");
    l.rel = rel; l.href = href; head.appendChild(l);
  }
  addLink("manifest", "manifest.json");
  addLink("apple-touch-icon", "apple-touch-icon.png");
  if (!document.querySelector('meta[name="apple-mobile-web-app-title"]')) {
    var m = document.createElement("meta");
    m.name = "apple-mobile-web-app-title"; m.content = "Hanli Reel"; head.appendChild(m);
  }

  /* service worker */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }

  var standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  if (standalone) return; /* app already installed aur app ki tarah khula hai */

  var ua = navigator.userAgent || "";
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var inApp = /FBAN|FBAV|Instagram|WhatsApp|Line\/|Snapchat|MicroMessenger|Telegram/i.test(ua);
  var isSafari = isIOS && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua) && !inApp;

  var KEY = "hanliInstallHide", HIDE_MS = 3 * 86400000, deferred = null, bar = null;
  function hidden() { try { return Date.now() - Number(localStorage.getItem(KEY) || 0) < HIDE_MS; } catch (e) { return false; } }
  function hide() { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} if (bar) { bar.remove(); bar = null; } }

  var css = document.createElement("style");
  css.textContent =
    "#pwaBar{position:fixed;left:10px;right:10px;bottom:68px;z-index:9990;background:#0B3D2E;color:#fff;border-radius:16px;padding:12px 14px;display:flex;align-items:center;gap:10px;box-shadow:0 6px 24px rgba(0,0,0,.35);font-family:Arial,sans-serif}" +
    "#pwaBar img{width:42px;height:42px;border-radius:10px;flex-shrink:0}" +
    "#pwaBar .t{flex:1;min-width:0;font-size:13px;line-height:1.4}#pwaBar .t b{display:block;font-size:14px}" +
    "#pwaBar button{border:0;border-radius:10px;padding:10px 14px;font-weight:700;font-size:13px;cursor:pointer;font-family:inherit}" +
    "#pwaBar .go{background:#C9A227;color:#0B3D2E}#pwaBar .x{background:transparent;color:#fff;padding:6px 8px;font-size:18px}";
  head.appendChild(css);

  function show(html, withBtn) {
    if (bar || hidden()) return;
    bar = document.createElement("div");
    bar.id = "pwaBar";
    bar.innerHTML = '<img src="icon-192.png" alt=""><div class="t">' + html + "</div>" +
      (withBtn ? '<button class="go" id="pwaGo">Install</button>' : "") +
      '<button class="x" id="pwaX" aria-label="Band karo">✕</button>';
    document.body.appendChild(bar);
    document.getElementById("pwaX").onclick = hide;
    if (withBtn) {
      document.getElementById("pwaGo").onclick = function () {
        if (!deferred) return;
        deferred.prompt();
        deferred.userChoice.then(function () { deferred = null; if (bar) { bar.remove(); bar = null; } });
      };
    }
  }

  /* Android / Chrome: seedha Install ka button */
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferred = e;
    show("<b>Hanli Reel ऐप इंस्टॉल karo</b>Home screen par ek tap me kholo", true);
  });
  window.addEventListener("appinstalled", function () { deferred = null; if (bar) { bar.remove(); bar = null; } });

  /* iPhone: apne-aap install nahi hota, isliye guide dikhao */
  if (isIOS) {
    setTimeout(function () {
      if (isSafari) show("<b>Hanli Reel ko ऐप banao</b>Neeche <b>Share ⬆️</b> dabao, phir <b>&quot;Add to Home Screen&quot;</b>", false);
      else show("<b>iPhone par install karne ke liye</b>Is link ko <b>Safari</b> me kholo, phir Share ⬆️ → Add to Home Screen", false);
    }, 2500);
  }
})();
