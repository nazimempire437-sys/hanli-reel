/* ===== R2 UPLOAD: purana Cloudinary upload apne-aap Cloudflare R2 Worker par chala jata hai ===== */
(function () {
  var R2_UPLOAD = "https://hanli-r2.nazimempire437.workers.dev/upload";
  var X = XMLHttpRequest.prototype, origOpen = X.open, origSend = X.send;
  X.open = function (method, url) {
    var a = [].slice.call(arguments);
    try {
      var u = String(url);
      if (/api\.cloudinary\.com\/.+\/(video|image)\/upload/.test(u)) {
        this.__r2 = /\/image\/upload/.test(u) ? "image" : "video";
        a[1] = R2_UPLOAD;
      }
    } catch (e) {}
    return origOpen.apply(this, a);
  };
  X.send = function (body) {
    if (this.__r2 && typeof FormData !== "undefined" && body instanceof FormData) {
      var f = body.get("file");
      if (f) {
        var t = (f.type || "").split(";")[0] || (this.__r2 === "image" ? "image/jpeg" : "video/mp4");
        this.setRequestHeader("Content-Type", t);
        return origSend.call(this, f);
      }
    }
    return origSend.call(this, body);
  };
})();

/* Hanli Reel PWA: manifest + service worker + Install button (Android) + guide (iPhone) */
(function () {
  var head = document.head;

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

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }

  var standalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
  if (standalone) return;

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

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferred = e;
    show("<b>Hanli Reel ऐप इंस्टॉल karo</b>Home screen par ek tap me kholo", true);
  });
  window.addEventListener("appinstalled", function () { deferred = null; if (bar) { bar.remove(); bar = null; } });

  if (isIOS) {
    setTimeout(function () {
      if (isSafari) show("<b>Hanli Reel ko ऐप banao</b>Neeche <b>Share ⬆️</b> dabao, phir <b>&quot;Add to Home Screen&quot;</b>", false);
      else show("<b>iPhone par install karne ke liye</b>Is link ko <b>Safari</b> me kholo, phir Share ⬆️ → Add to Home Screen", false);
    }, 2500);
  }
})();
