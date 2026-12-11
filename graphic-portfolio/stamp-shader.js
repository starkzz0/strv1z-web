/* STRV1Z — stamp shader for posters (graphic-portfolio/stamp-shader.js)
   Companion to stamp-shader.css.
   1. Perforation mask: builds an SVG (400x500, the 4:5 stamp box) with a
      white sheet and black holes punched along its perimeter, applied as
      mask-image to every [data-stamp-mask] element. The stamp must keep
      aspect-ratio:4/5 or the holes stretch.
   2. Tilt + gloss: pointermove over [data-stamp] eases --rx/--ry (rotate),
      --mx/--my (gloss position) and --dx/--dy (parallax) toward the pointer.
      Skipped entirely for prefers-reduced-motion.
   3. Demo page only ([data-stamp-demo]): style/poster controls, focus
      zoom overlay (the dark close-up from the reference clip) and a
      canvas PNG export of the current stamp.
   Integration pages (index/works) only need the mask + tilt: mark the
   sheet element with data-stamp-mask and the moving part with data-stamp. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var tiltScale = 1; /* demo slider multiplier; 1 on integration pages */

  /* ---------- 1. perforation mask ---------- */
  function perforationMask(spacing, radius) {
    /* Sheet fills the whole stamp box, so hole centres sit ON its boundary
       (0 / W / 0 / H) and the circles bite semicircles out of the edge.
       Corner holes included — they quarter-round the corners, as punched. */
    var W = 400, H = 500;
    var circles = "";
    var i, x, y;
    var cols = Math.max(2, Math.round(W / spacing));
    var rows = Math.max(2, Math.round(H / spacing));
    var sx = W / cols, sy = H / rows;
    function hole(cx, cy) { circles += '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + radius + '"/>'; }
    for (i = 0; i <= cols; i++) {
      x = sx * i;
      hole(x, 0); hole(x, H);
    }
    for (i = 1; i < rows; i++) {
      y = sy * i;
      hole(0, y); hole(W, y);
    }
    var svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 " + W + " " + H + "'>" +
      "<rect width='" + W + "' height='" + H + "' fill='white'/>" +
      "<g fill='black'>" + circles + "</g></svg>";
    return "url(\"data:image/svg+xml," + encodeURIComponent(svg) + "\")";
  }
  var PERF = perforationMask(17, 7);
  function applyMask(el) {
    el.style.webkitMaskImage = PERF;
    el.style.maskImage = PERF;
    el.style.webkitMaskSize = "100% 100%";
    el.style.maskSize = "100% 100%";
  }

  /* ---------- 2. tilt / gloss tracking ---------- */
  function track(el) {
    var raf = null, tx = 0, ty = 0, cx = 0, cy = 0, inside = false;
    function loop() {
      cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12;
      var mx = (cx + 1) / 2 * 100, my = (cy + 1) / 2 * 100;
      el.style.setProperty("--dx", cx.toFixed(3));
      el.style.setProperty("--dy", cy.toFixed(3));
      el.style.setProperty("--mx", mx.toFixed(1) + "%");
      el.style.setProperty("--my", my.toFixed(1) + "%");
      el.style.setProperty("--rx", (-cy * 11 * tiltScale).toFixed(2) + "deg");
      el.style.setProperty("--ry", (cx * 13 * tiltScale).toFixed(2) + "deg");
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001 || inside) raf = requestAnimationFrame(loop);
      else raf = null;
    }
    function kick() { if (!raf) raf = requestAnimationFrame(loop); }
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      if (!r.width) return;
      tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      ty = ((e.clientY - r.top) / r.height) * 2 - 1;
      inside = true; kick();
    });
    el.addEventListener("pointerleave", function () {
      inside = false; tx = 0; ty = 0; kick();
    });
  }
  /* Re-runnable init: works.html re-renders its grid on filter changes, so
     script.js calls window.__stampInit(container) after each render. */
  function stampInit(root) {
    root = root || document;
    root.querySelectorAll("[data-stamp-mask]").forEach(applyMask);
    if (!reduce) root.querySelectorAll("[data-stamp]").forEach(function (el) {
      if (!el.dataset.stampTracked) { el.dataset.stampTracked = "1"; track(el); }
    });
  }
  window.__stampInit = stampInit;
  stampInit(document);

  /* ---------- 3. demo page ---------- */
  var demo = document.querySelector("[data-stamp-demo]");
  if (!demo) return;

  var stamps = Array.prototype.slice.call(demo.querySelectorAll(".stamp[data-stamp]"));
  var focusOverlay = document.getElementById("stampFocus");
  var focusImg = focusOverlay ? focusOverlay.querySelector("img") : null;
  var focusStamp = focusOverlay ? focusOverlay.querySelector(".stamp") : null;
  var focusMode = document.getElementById("focusMode");

  var MODE_DEFAULTS = {
    color:    { gloss: 0.5,  weave: 0.22 },
    denim:    { gloss: 0.4,  weave: 0.5 },
    kogei:    { gloss: 0.65, weave: 0.55 },
    obsidian: { gloss: 1.0,  weave: 0.3 }
  };
  var NAMES = { color: "Colour", denim: "Selvedge Denim", kogei: "Black Kogei", obsidian: "Obsidian" };

  /* --gloss/--weave must be set inline on each stamp: a value inherited from
     the demo root loses to the [data-mode] rules in stamp-shader.css. */
  function applyAmounts(gloss, weave) {
    stamps.forEach(function (s) {
      s.style.setProperty("--gloss", gloss.toFixed(2));
      s.style.setProperty("--weave", weave.toFixed(2));
    });
    if (focusStamp) {
      focusStamp.style.setProperty("--gloss", "1.00");
      focusStamp.style.setProperty("--weave", weave.toFixed(2));
    }
    var g = document.getElementById("glossRange"), w = document.getElementById("weaveRange");
    if (g) { g.value = Math.round(gloss * 100); document.getElementById("glossRangeOut").textContent = g.value + "%"; }
    if (w) { w.value = Math.round(weave * 100); document.getElementById("weaveRangeOut").textContent = w.value + "%"; }
  }
  function setMode(mode) {
    stamps.forEach(function (s) { s.dataset.mode = mode; });
    if (focusStamp) focusStamp.dataset.mode = "obsidian";
    demo.querySelectorAll("[data-mode-btn]").forEach(function (b) {
      b.classList.toggle("on", b.dataset.modeBtn === mode);
    });
    var out = document.getElementById("modeName");
    if (out) out.textContent = "Style — " + (NAMES[mode] || mode);
    var d = MODE_DEFAULTS[mode] || MODE_DEFAULTS.color;
    applyAmounts(d.gloss, d.weave);
  }
  demo.querySelectorAll("[data-mode-btn]").forEach(function (b) {
    b.addEventListener("click", function () { setMode(b.dataset.modeBtn); });
  });

  /* sliders -> inline vars on every stamp (tilt feeds the track loop) */
  var glossInput = document.getElementById("glossRange");
  var weaveInput = document.getElementById("weaveRange");
  function sliderAmounts() {
    applyAmounts(
      glossInput ? Number(glossInput.value) / 100 : 0.5,
      weaveInput ? Number(weaveInput.value) / 100 : 0.22
    );
  }
  if (glossInput) glossInput.addEventListener("input", sliderAmounts);
  if (weaveInput) weaveInput.addEventListener("input", sliderAmounts);
  /* no initial apply: the three demo stamps start in different modes and
     their CSS --gloss/--weave defaults should show until touched */
  var tiltInput = document.getElementById("tiltRange");
  if (tiltInput) {
    tiltScale = Number(tiltInput.value) / 100;
    tiltInput.addEventListener("input", function () {
      tiltScale = Number(tiltInput.value) / 100;
      document.getElementById("tiltRangeOut").textContent = tiltInput.value + "%";
    });
  }

  /* poster picker + upload */
  var artImgs = stamps.map(function (s) { return s.querySelector(".stamp__art img"); });
  demo.querySelectorAll("[data-poster-btn]").forEach(function (b) {
    b.addEventListener("click", function () {
      artImgs.forEach(function (img, i) { if (img && b.dataset.posterBtn) img.src = b.dataset.posterBtn; });
      if (focusImg && b.dataset.posterBtn) focusImg.src = b.dataset.posterBtn;
      demo.querySelectorAll("[data-poster-btn]").forEach(function (x) { x.classList.toggle("on", x === b); });
    });
  });
  var fileInput = document.getElementById("posterUpload");
  if (fileInput) fileInput.addEventListener("change", function () {
    var f = fileInput.files && fileInput.files[0];
    if (!f) return;
    var url = URL.createObjectURL(f);
    artImgs.forEach(function (img) { if (img) img.src = url; });
    if (focusImg) focusImg.src = url;
  });

  /* focus zoom: click a stamp -> dark obsidian close-up (reference clip, 5-7s) */
  function openFocus(img) {
    if (!focusOverlay) return;
    if (focusImg && img) focusImg.src = img.currentSrc || img.src;
    focusOverlay.classList.add("open");
    document.documentElement.classList.add("scroll-locked");
    var cb = document.getElementById("focusClose");
    if (cb) cb.focus();
  }
  function closeFocus() {
    if (!focusOverlay) return;
    focusOverlay.classList.remove("open");
    document.documentElement.classList.remove("scroll-locked");
  }
  stamps.forEach(function (s) {
    s.addEventListener("click", function () { openFocus(s.querySelector("img")); });
    s.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openFocus(s.querySelector("img")); }
    });
  });
  if (focusOverlay) {
    focusOverlay.addEventListener("click", function (e) { if (e.target === focusOverlay) closeFocus(); });
  }
  var closeBtn = document.getElementById("focusClose");
  if (closeBtn) closeBtn.addEventListener("click", closeFocus);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeFocus(); });

  /* ---------- PNG export (canvas rendering of the current stamp) ---------- */
  function drawCover(ctx, img, x, y, w, h) {
    var ir = (img.naturalWidth || 1) / (img.naturalHeight || 1), r = w / h, sw, sh, sx, sy;
    if (ir > r) { sh = img.naturalHeight; sw = sh * r; sx = (img.naturalWidth - sw) / 2; sy = 0; }
    else { sw = img.naturalWidth; sh = sw / r; sx = 0; sy = (img.naturalHeight - sh) / 2; }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }
  function exportPNG() {
    var img = artImgs[0];
    if (!img || !img.complete || !img.naturalWidth) return;
    var W = 1200, H = 1500, padX = 54, top = 54, bottom = 190;
    var mode = (stamps[0] && stamps[0].dataset.mode) || "color";
    var dark = mode === "kogei" || mode === "obsidian";
    var c = document.createElement("canvas"); c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    /* perforated sheet: full rect minus perimeter holes (evenodd clip) */
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    /* hole centres ON the sheet boundary so they bite the edge (matches the CSS mask) */
    var spacing = 52, r = 21, i, px, py;
    var cols = Math.round(W / spacing), rows = Math.round(H / spacing);
    var sx2 = W / cols, sy2 = H / rows;
    function hole(cx, cy) { ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, Math.PI * 2); }
    for (i = 0; i <= cols; i++) { px = sx2 * i; hole(px, 0); hole(px, H); }
    for (i = 1; i < rows; i++) { py = sy2 * i; hole(0, py); hole(W, py); }
    ctx.clip("evenodd");
    ctx.fillStyle = dark ? (mode === "obsidian" ? "#08080A" : "#111214") : "#EFE9DC";
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.beginPath(); ctx.rect(padX, top, W - padX * 2, H - top - bottom); ctx.clip();
    if (mode === "denim") ctx.filter = "saturate(.68) contrast(1.07) brightness(.95)";
    if (mode === "kogei") ctx.filter = "grayscale(1) contrast(1.5) brightness(.62)";
    if (mode === "obsidian") ctx.filter = "grayscale(1) contrast(1.65) brightness(.5)";
    drawCover(ctx, img, padX, top, W - padX * 2, H - top - bottom);
    ctx.filter = "none";
    /* weave */
    var weaveA = mode === "denim" ? 0.32 : mode === "kogei" ? 0.38 : 0.16;
    ctx.globalCompositeOperation = "overlay";
    ctx.fillStyle = "rgba(0,0,0," + weaveA + ")";
    for (var wx = padX; wx < W - padX; wx += 6) ctx.fillRect(wx, top, 1.5, H - top - bottom);
    ctx.fillStyle = "rgba(255,255,255," + (weaveA * 0.6) + ")";
    for (var wy = top; wy < H - bottom; wy += 6) ctx.fillRect(padX, wy, W - padX * 2, 1.5);
    /* obsidian gloss */
    ctx.globalCompositeOperation = "screen";
    var g = ctx.createRadialGradient(W * 0.38, H * 0.34, 40, W * 0.38, H * 0.34, 620);
    g.addColorStop(0, "rgba(255,255,255,.34)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.fillRect(padX, top, W - padX * 2, H - top - bottom);
    ctx.globalCompositeOperation = "source-over";
    ctx.restore();
    ctx.fillStyle = dark ? "#C9CED6" : "#454034";
    ctx.font = "600 26px 'Space Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText("S T R V 1 Z  ·  P O S T E R  ·  2 0 2 6", W / 2, H - 78);
    var a = document.createElement("a");
    a.download = "strv1z-posterstamp-" + mode + ".png";
    a.href = c.toDataURL("image/png");
    document.body.appendChild(a); a.click(); a.remove();
  }
  var exportBtn = document.getElementById("exportPNG");
  if (exportBtn) exportBtn.addEventListener("click", exportPNG);
})();
