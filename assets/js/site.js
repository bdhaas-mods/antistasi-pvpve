/* Antistasi Ultimate – PvP & PvE · community site script
   No dependencies. Features: EN/RU switch, mobile nav, active link, lightbox,
   single-open accordion, scroll reveal, background/clip video control. */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var LANGS = ["en", "ru", "uk", "pl", "de", "nl", "fr", "es", "zh"], KEY = "au_lang";
  var SURVEY = "https://bdhaas-mods.github.io/antistasi-survey/";
  var reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || d).querySelectorAll(sel)); }

  /* ---------------- language ---------------- */
  var TZ_LANG = { ru: /^(Europe\/(Moscow|Kaliningrad|Samara|Volgograd|Saratov|Ulyanovsk|Astrakhan|Kirov|Minsk)|Asia\/(Yekaterinburg|Omsk|Novosibirsk|Barnaul|Tomsk|Novokuznetsk|Krasnoyarsk|Irkutsk|Chita|Yakutsk|Khandyga|Vladivostok|Ust-Nera|Magadan|Sakhalin|Srednekolymsk|Kamchatka|Anadyr|Almaty|Qostanay|Bishkek))$/,
    uk: /^Europe\/(Kyiv|Kiev|Uzhgorod|Zaporozhye)$/, pl: /^Europe\/Warsaw$/, de: /^Europe\/(Berlin|Busingen|Vienna|Zurich|Vaduz)$/,
    nl: /^(Europe\/(Amsterdam|Brussels)|America\/Paramaribo)$/, fr: /^(Europe\/(Paris|Monaco|Luxembourg)|America\/(Montreal|Martinique|Guadeloupe|Cayenne)|Indian\/Reunion|Africa\/(Dakar|Abidjan|Algiers|Tunis|Casablanca))$/,
    es: /^(Europe\/Madrid|Atlantic\/Canary|America\/(Mexico_City|Monterrey|Merida|Cancun|Tijuana|Chihuahua|Hermosillo|Bogota|Lima|Santiago|Caracas|Montevideo|Asuncion|La_Paz|Guayaquil|Panama|Costa_Rica|Guatemala|El_Salvador|Tegucigalpa|Managua|Havana|Santo_Domingo|Puerto_Rico|Argentina\/.*|Buenos_Aires))$/,
    zh: /^Asia\/(Shanghai|Chongqing|Chungking|Harbin|Urumqi|Kashgar|Hong_Kong|Macau|Taipei)$/ };
  function pickLang() {
    var q = new URLSearchParams(location.search).get("lang");
    if (LANGS.indexOf(q) > -1) return q;
    var s = load(KEY);
    if (LANGS.indexOf(s) > -1) return s;
    // where you are: the time zone tells the country (no location request, nothing sent anywhere)
    try { var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      for (var l in TZ_LANG) if (TZ_LANG[l].test(tz)) return l; } catch (e) {}
    var list = navigator.languages || [navigator.language || ""];
    for (var i = 0; i < list.length; i++) { var n = String(list[i]).slice(0, 2).toLowerCase(); if (LANGS.indexOf(n) > -1) return n; }
    return "en";
  }

  function setLang(lang, save) {
    if (LANGS.indexOf(lang) < 0) lang = "en";
    root.setAttribute("data-lang", lang);
    root.lang = lang;
    if (save) store(KEY, lang);
    $all(".lang button[data-set-lang]").forEach(function (b) {
      var on = b.getAttribute("data-set-lang") === lang;
      b.classList.toggle("on", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    // page title: <html data-title-en=".." data-title-ru="..">
    $all(".lang-code").forEach(function (c) { c.textContent = lang.toUpperCase(); });
    var t = root.getAttribute("data-title-" + lang);
    if (t) d.title = t;
    // translated attributes: <img data-i18n data-en-alt=".." data-ru-alt="..">
    $all("[data-i18n]").forEach(function (el) {
      Array.prototype.slice.call(el.attributes).forEach(function (a) {
        var p = "data-" + lang + "-";
        if (a.name.indexOf(p) === 0) el.setAttribute(a.name.slice(p.length), a.value);
      });
    });
    // survey links open in the reader's language
    $all("a[data-survey]").forEach(function (a) { a.href = SURVEY + (lang === "ru" ? "?lang=ru" : ""); });
    // keep ?lang= in the URL in sync if it is there
    var u = new URL(location.href);
    if (u.searchParams.has("lang") && u.searchParams.get("lang") !== lang) {
      u.searchParams.set("lang", lang);
      history.replaceState(null, "", u.toString());
    }
    try { d.dispatchEvent(new CustomEvent("langchange", { detail: { lang: lang } })); } catch (e) {}
  }

  /* ---------------- header / nav ---------------- */
  function initNav() {
    var header = d.querySelector(".site-header");
    if (!header) return;
    var toggle = header.querySelector(".nav-toggle");
    function close() { header.classList.remove("nav-open"); if (toggle) toggle.setAttribute("aria-expanded", "false"); }
    if (toggle) {
      toggle.addEventListener("click", function () {
        var open = header.classList.toggle("nav-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }
    $all(".main-nav a", header).forEach(function (a) { a.addEventListener("click", close); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    window.addEventListener("resize", function () { if (window.innerWidth > 1020) close(); });
    d.addEventListener("click", function (e) { if (!header.contains(e.target)) close(); });

    // active link
    var page = d.body.getAttribute("data-page") ||
      (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
    $all(".main-nav a").forEach(function (a) {
      var f = (a.getAttribute("href") || "").split(/[?#]/)[0].replace(/\.html$/, "") || "index";
      if (f === page) { a.classList.add("active"); a.setAttribute("aria-current", "page"); }
    });

    // shadow when scrolled
    var onScroll = function () { header.classList.toggle("scrolled", window.scrollY > 10); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    var menu = d.querySelector("[data-lang-menu]");
    if (menu) {
      var cur = menu.querySelector(".lang-current");
      var close = function () { menu.classList.remove("open"); cur.setAttribute("aria-expanded", "false"); };
      cur.addEventListener("click", function (e) {
        e.stopPropagation(); var o = menu.classList.toggle("open"); cur.setAttribute("aria-expanded", o ? "true" : "false");
        if (o) { var on = menu.querySelector("button.on"); if (on) on.scrollIntoView({ block: "nearest" }); }
      });
      d.addEventListener("click", function (e) { if (!menu.contains(e.target)) close(); });
      d.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    }
    $all(".lang button[data-set-lang]").forEach(function (b) {
      b.addEventListener("click", function () { setLang(b.getAttribute("data-set-lang"), true); if (menu) menu.classList.remove("open"); });
    });
  }

  /* ---------------- lightbox ---------------- */
  // <a class="gallery-item" href="big.jpg" data-lightbox="group"><img ...><span class="cap">..</span></a>
  var lb, lbItems = [], lbIndex = 0, lbLastFocus = null;
  function buildLightbox() {
    lb = d.createElement("div");
    lb.className = "lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "Media viewer");
    lb.innerHTML = '<figure><div class="lb-media"></div><figcaption><span class="lb-count"></span><span class="lb-cap"></span></figcaption></figure>' +
      '<button class="lb-prev" type="button" aria-label="Previous">&#9664;</button>' +
      '<button class="lb-next" type="button" aria-label="Next">&#9654;</button>' +
      '<button class="lb-close" type="button" aria-label="Close">&#10005;</button>';
    d.body.appendChild(lb);
    lb.querySelector(".lb-close").addEventListener("click", closeLb);
    lb.querySelector(".lb-prev").addEventListener("click", function () { showLb(lbIndex - 1); });
    lb.querySelector(".lb-next").addEventListener("click", function () { showLb(lbIndex + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
    d.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLb();
      else if (e.key === "ArrowLeft") showLb(lbIndex - 1);
      else if (e.key === "ArrowRight") showLb(lbIndex + 1);
    });
    var sx = null;
    lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) showLb(lbIndex + (dx < 0 ? 1 : -1));
    });
  }
  function showLb(i) {
    var n = lbItems.length;
    lbIndex = (i + n) % n;
    var a = lbItems[lbIndex], href = a.getAttribute("href"), box = lb.querySelector(".lb-media");
    box.innerHTML = "";
    var m;
    if (/\.(mp4|webm)(\?|$)/i.test(href)) {
      m = d.createElement("video");
      m.src = href; m.controls = true; m.playsInline = true; m.loop = true;
      var poster = a.getAttribute("data-poster"); if (poster) m.poster = poster;
      if (!reduce.matches) m.autoplay = true;
    } else {
      m = d.createElement("img");
      m.src = href;
      var img = a.querySelector("img");
      m.alt = img ? img.alt : "";
    }
    box.appendChild(m);
    var cap = a.querySelector(".cap");
    lb.querySelector(".lb-cap").innerHTML = cap ? cap.innerHTML : "";
    lb.querySelector(".lb-count").textContent = n > 1 ? (lbIndex + 1) + " / " + n : "";
    lb.classList.toggle("single", n < 2);
  }
  function openLb(a) {
    if (!lb) buildLightbox();
    var g = a.getAttribute("data-lightbox");
    lbItems = g ? $all('[data-lightbox="' + g + '"]') : [a];
    lbLastFocus = a;
    pauseClips();
    lb.classList.add("open");
    d.body.classList.add("lb-lock");
    showLb(Math.max(0, lbItems.indexOf(a)));
    lb.querySelector(".lb-close").focus();
  }
  function closeLb() {
    lb.classList.remove("open");
    d.body.classList.remove("lb-lock");
    lb.querySelector(".lb-media").innerHTML = "";
    if (lbLastFocus) lbLastFocus.focus();
    syncVideos();
  }
  function initLightbox() {
    d.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[data-lightbox]");
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      openLb(a);
    });
  }

  /* ---------------- accordion ---------------- */
  // <div class="accordion" data-single> <details class="acc">…</details> … </div>
  function initAccordion() {
    $all(".accordion[data-single]").forEach(function (acc) {
      acc.addEventListener("toggle", function (e) {
        if (!e.target.open) return;
        $all("details.acc", acc).forEach(function (x) { if (x !== e.target) x.open = false; });
      }, true);
    });
    // open the FAQ item named in the URL hash (#faq-xyz)
    if (location.hash) {
      var t = d.getElementById(location.hash.slice(1));
      if (t && t.tagName === "DETAILS") t.open = true;
    }
  }

  /* ---------------- scroll reveal ---------------- */
  function initReveal() {
    var els = $all(".reveal");
    if (!("IntersectionObserver" in window) || reduce.matches) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------------- videos ---------------- */
  // #bg = blurred background loop. video[data-autoplay] = muted feature clips (played only while visible).
  var visible = new Set();
  function tryPlay(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  function pauseClips() { $all("#bg, video[data-autoplay]").forEach(function (v) { v.pause(); }); }
  function syncVideos() {
    var stop = reduce.matches || d.hidden || (lb && lb.classList.contains("open"));
    var bg = d.getElementById("bg");
    if (bg) { if (stop) bg.pause(); else tryPlay(bg); }
    $all("video[data-autoplay]").forEach(function (v) {
      if (!stop && visible.has(v)) tryPlay(v); else v.pause();
    });
  }
  function initVideos() {
    $all("#bg, video[data-autoplay]").forEach(function (v) {
      v.muted = true; v.setAttribute("muted", ""); v.playsInline = true; v.loop = true;
      v.removeAttribute("autoplay");
    });
    var clips = $all("video[data-autoplay]");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) visible.add(en.target); else visible.delete(en.target); });
        syncVideos();
      }, { threshold: 0.25 });
      clips.forEach(function (v) { io.observe(v); });
    } else clips.forEach(function (v) { visible.add(v); });
    d.addEventListener("visibilitychange", syncVideos);
    if (reduce.addEventListener) reduce.addEventListener("change", syncVideos);
    else if (reduce.addListener) reduce.addListener(syncVideos);
    syncVideos();
  }

  /* ---------------- misc ---------------- */
  function initMisc() {
    // floating socials step aside when the footer (which has the same links) is on screen
    var soc = d.querySelector(".socials"), foot = d.querySelector(".site-footer");
    if (soc && foot && "IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { soc.classList.toggle("away", en[0].isIntersecting); }).observe(foot);
    }
    $all("[data-year]").forEach(function (e) { e.textContent = new Date().getFullYear(); });
    // external links open in a new tab
    $all('a[href^="http"]').forEach(function (a) {
      if (a.host !== location.host && !a.hasAttribute("target")) { a.target = "_blank"; a.rel = "noopener"; }
    });
  }

  root.classList.add("js");
  setLang(pickLang(), new URLSearchParams(location.search).has("lang"));

  /* ---------------- module simulator (gameplay.html#modules) ---------------- */
  function initModuleSim() {
    var sim = d.getElementById("module-sim"); if (!sim) return;
    var video = d.getElementById("modsim-video"), base = "assets/media/modules/";
    function clip() {
      if (sim.classList.contains("sling")) return "s26_sling";
      if (sim.getAttribute("data-loc") === "factory") return ["t12_factory_m1", "t13_factory_m2", "t14_factory_m3"][+sim.getAttribute("data-n") - 1];
      return "s27_install";
    }
    var still = d.getElementById("modsim-img");
    function play() {
      var loc = sim.getAttribute("data-loc"), useStill = still && !sim.classList.contains("sling") && loc !== "factory";
      if (still) {
        still.hidden = !useStill; video.style.visibility = useStill ? "hidden" : "";
        if (useStill) { still.src = "assets/media/guide/mod_" + loc + ".jpg"; still.classList.remove("zoom"); void still.offsetWidth; still.classList.add("zoom"); video.pause(); return; }
      }
      var c = clip(), src = base + c + ".mp4";
      if (video.getAttribute("data-clip") !== c) {
        video.setAttribute("data-clip", c); video.poster = base + c + ".jpg";
        video.src = src; video.load();
      }
      var pr = video.play(); if (pr && pr.catch) pr.catch(function () {});
    }
    function mark() {
      $all(".modsim-loc").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-set-loc") === sim.getAttribute("data-loc")); });
      $all(".modsim-n").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-set-n") === sim.getAttribute("data-n")); });
      var s = sim.querySelector(".modsim-sling"); if (s) s.classList.toggle("on", sim.classList.contains("sling"));
    }
    sim.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || !sim.contains(b)) return;
      if (b.hasAttribute("data-set-loc")) { sim.setAttribute("data-loc", b.getAttribute("data-set-loc")); sim.classList.remove("sling"); }
      else if (b.hasAttribute("data-set-n")) { sim.setAttribute("data-n", b.getAttribute("data-set-n")); sim.classList.remove("sling"); }
      else if (b.classList.contains("modsim-sling")) { sim.classList.toggle("sling"); }
      else return;
      mark(); play();
    });
    mark(); video.setAttribute("data-clip", "t12_factory_m1");
  }
  function start() { initNav(); setLang(root.getAttribute("data-lang")); initLightbox(); initAccordion(); initReveal(); initVideos(); initMisc(); initModuleSim(); }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", start); else start();

  window.AU = { setLang: setLang, openLightbox: openLb };
})();
