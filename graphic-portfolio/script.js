// EDIT ONCE — global site settings (name, city, contact email, form endpoint)
// ============================================================
// STRV1Z — behavior (graphic-portfolio/script.js)
// Commissions only: custom posters, banners, layouts, album artwork.
// Booking: two slots at a time, email-first.
// See terms.html for commission terms.
// ============================================================
// MAP: loader → hero canvas → clock → smooth scroll → header → page
//      transitions → tilted grid → WORKS ★
//      → TOC sidebar → reveal on scroll → forms.
// NOTHING below needs editing except the marked ★ arrays + SITE above.
// ============================================================
const SITE = { name:"strv1z", giant:"STRV1Z", city:"YOUR CITY", email:"hello@example.com",
  web3formsKey:"", // ★ paste your access key from web3forms.com (free, no account) to make forms deliver; empty = mailto fallback
};
const POSTERS = [
  { id:"NOISE", title:"Noise Zine", desc:"GRUNGE TYPE / 2025", bg:"#181818" },
  { id:"BLOOM", title:"Bloom Fest", desc:"TEXTURED / 2025", bg:"#24241F" },
  { id:"FERN", title:"Fern & Co", client:"Personal project", desc:"BRAND POSTER / 2024", bg:"#181818" },
  { id:"ARCADE", title:"Retro Arcade", client:"Personal project", desc:"LOGO + POSTER / 2024", bg:"#181818" },
  { id:"SUNSET", title:"Sunset Records", client:"Personal project", desc:"GIG POSTER / 2024", bg:"#2A2118" },
  { id:"TYPE", title:"Grotesk Spec", client:"Personal project", desc:"TYPE POSTER / 2023", bg:"#181818" },
];
const FAQS = [
  ["What services do you provide?","Custom posters, banners, page layouts and album artwork — from concept to print-ready files. See <a href='#services'>Services</a> for current offerings."],
  ["What is your typical turnaround?","Posters 3–5 days, banners 2–4 days, layouts and artwork 1–2 weeks. Rush 48h available on request."],
  ["How does pricing work?","Every project is quoted individually based on scope, usage and turnaround — no fixed price list. Write via the <a href='#contact'>booking form</a> and I confirm your quote within 24 hours."],
  ["How do we start?","Send the booking form with your idea, or email me directly. I confirm scope, date and quote within 24h; work begins after a 50% upfront deposit. Two commission slots at a time."],
  ["How many revisions are included?","Two revision rounds on the approved concept are included. Further revisions or direction changes are charged at my standard hourly rate."],
  ["What files and rights do I get?","Print-ready PDF, web PNG and source files on request. Your commission includes commercial use for the agreed purpose — full terms live on the <a href='terms.html'>Terms page</a>."],
];
const $ = id => document.getElementById(id);
// drop orphaned shop data from retired carts (shop removed; commissions only)
try{localStorage.removeItem("strv1z_cart");localStorage.removeItem("strv1z_shopify");}catch(e){}
// entrance fade plays once per session — later page views paint instantly
try{ sessionStorage.setItem("strv1z_seen","1"); }catch(e){}
// loader — fast minimal veil: eased 0→100 counter, quick fade-rise exit (guarded, skips on reduced motion)
(function(){
  const box = $("loader"); if(!box) return;
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){ box.remove(); return; }
  // safety: never trap the visitor
  const kill = setTimeout(()=>{ box.classList.add("done"); setTimeout(()=>box.remove(), 650); }, 4000);
  const count = $("loaderCount"), bar = $("loaderBar");
  const DUR = 750, t0 = performance.now();
  function tick(t){
    const k = Math.min(1, (t - t0) / DUR);
    const n = Math.round(100 * (1 - Math.pow(1 - k, 2)));
    if(count) count.textContent = String(n).padStart(2,"0");
    if(bar) bar.style.width = n + "%";
    if(k < 1){ requestAnimationFrame(tick); return; }
    clearTimeout(kill);
    setTimeout(()=>{ box.classList.add("done"); setTimeout(()=>box.remove(), 650); }, 120);
  }
  requestAnimationFrame(tick);
})();
// LE RÊVE header title — change giant word once here via SITE.giant (skip shop hero)
if($("lereveTitle")&&!document.querySelector(".shop-hero")) $("lereveTitle").textContent = SITE.giant;
if($("lereveBrand")) $("lereveBrand").textContent = SITE.giant;
if($("featSignName")) $("featSignName").textContent = SITE.name;
if($("giantName")) $("giantName").textContent = SITE.giant;
if($("aboutName")) $("aboutName").textContent = SITE.name;
document.querySelectorAll(".brand").forEach(b=>b.textContent = SITE.giant);
if($("city")) $("city").textContent = SITE.city;
if($("cityM")) $("cityM").textContent = SITE.city;

// auto-switching header image
(function(){
  const box = $("lereveSlides");
  if(!box) return;
  const slides = [...box.querySelectorAll(".lereve-slide")];
  let i = 0;
  setInterval(()=>{
    slides[i].classList.remove("is-active");
    i = (i+1) % slides.length;
    slides[i].classList.add("is-active");
  }, 2800);
})();

// hero magnet-lines field — lines ease toward the cursor (guarded)
(function(){
  const grid = $("magnetGrid"); if(!grid) return;
  // cursor-driven effect — dead weight (and battery drain) on touch
  if(matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(pointer: coarse)").matches){ grid.remove(); return; }
  const ROWS = 12, COLS = 20;
  grid.style.gridTemplateColumns = `repeat(${COLS},1fr)`;
  grid.style.gridTemplateRows = `repeat(${ROWS},1fr)`;
  const lines = [];
  for(let i=0;i<ROWS*COLS;i++){
    const s = document.createElement("span");
    grid.appendChild(s);
    lines.push({ el:s, a:0, t:0, cx:0, cy:0 });
  }
  const mouse = { x:innerWidth/2, y:innerHeight/2 };
  addEventListener("pointermove", e=>{ mouse.x = e.clientX; mouse.y = e.clientY; }, {passive:true});
  // measure once in PAGE coordinates (resize/fonts only) — the animation loop
  // then needs zero layout reads; scrolling converts the cursor instead.
  function measure(){
    const sx = scrollX, sy = scrollY;
    for(const l of lines){
      const r = l.el.getBoundingClientRect();
      l.cx = r.left + sx + r.width / 2; l.cy = r.top + sy + r.height / 2;
    }
  }
  measure();
  addEventListener("resize", measure);
  setTimeout(measure, 1200);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  let raf = 0;
  function frame(){
    const mx = mouse.x + scrollX, my = mouse.y + scrollY;
    for(const l of lines){
      const ang = Math.atan2(my - l.cy, mx - l.cx) * 180 / Math.PI;
      let d = ang - l.a;
      while(d > 180) d -= 360; while(d < -180) d += 360;
      l.a += d * 0.12;
      l.el.style.transform = `rotate(${l.a.toFixed(2)}deg)`;
    }
    raf = requestAnimationFrame(frame);
  }
  // run only while the hero is on screen — nothing burns in the background
  if("IntersectionObserver" in window){
    new IntersectionObserver(en=>{
      if(en[0].isIntersecting){ if(!raf) raf = requestAnimationFrame(frame); }
      else if(raf){ cancelAnimationFrame(raf); raf = 0; }
    }, {rootMargin:"120px"}).observe(grid);
  } else raf = requestAnimationFrame(frame);
})();

// clock
function tick(){
  const t = new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
  ["clock","clock2","clockM"].forEach(id=>{ const e=$(id); if(e) e.textContent=t+" GMT"; });
}
tick(); setInterval(tick, 15000);

// buttery smooth scrolling (Lenis) across the whole site
(function initSmooth(){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // Lenis misbehaves in Firefox-based browsers (janky wheel/trackpad
  // scrolling, scrollbar flicker) — fall back to native smooth scrolling
  // (scroll-behavior: smooth in CSS) there instead.
  if(/Firefox/i.test(navigator.userAgent)) return;
  if(!window.Lenis) return;
  const lenis = new window.Lenis({ lerp:0.09, wheelMultiplier:1, anchors:true, autoRaf:true });
  window.__lenis = lenis;
})();
function smoothTo(target){
  const el = typeof target === "string" ? document.querySelector(target) : target;
  if(!el) return;
  if(window.__lenis) window.__lenis.scrollTo(el, { offset:-90, duration:1.2 });
  else el.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
}
// modal scroll lock — freezes the page behind any overlay, keeps inner scrolling,
// and compensates the scrollbar width so nothing shifts sideways.
function lockScroll(on){
  const de = document.documentElement;
  if(on){
    if(lockScroll._prev === undefined) lockScroll._prev = document.activeElement;
    const sw = window.innerWidth - de.clientWidth;
    de.style.paddingRight = sw > 0 ? sw + "px" : "";
    de.classList.add("scroll-locked");
    if(window.__lenis) window.__lenis.stop();
  } else {
    de.classList.remove("scroll-locked"); de.style.paddingRight = "";
    if(window.__lenis) window.__lenis.start();
    const p = lockScroll._prev; lockScroll._prev = undefined;
    if(p && document.contains(p)){ try{ p.focus({preventScroll:true}); }catch(e){} }
  }
}

// persistent header: same blur state on both pages, no sudden jump
function syncHeader(){ const h=$("siteHeader"); if(!h) return; h.classList.toggle("scrolled", window.scrollY>24); }
window.addEventListener("scroll", syncHeader, {passive:true}); syncHeader();

// directional page transitions: swipe along navbar order (HOME included).
// forward (later in nav) slides out to the left and the next page slides in
// from the right; backward mirrors it. Pages outside the navbar order (shop,
// content links, hashes) fall back to a plain cross-fade.
const NAV_ORDER = ["index.html","works.html","terms.html"];
function pageFile(href){ return new URL(href, location.href).pathname.split("/").pop() || "index.html"; }
document.addEventListener("click", e=>{
  // href*=".html" (not href$): also catches deep links like works.html?work=3
  const a=e.target.closest('a[href*=".html"]');
  if(!a||a.target==="_blank") return;
  // let modified clicks (new tab / download / context menu) behave natively
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0) return;
  const url=new URL(a.getAttribute("href"), location.href);
  if(url.origin!==location.origin) return;
  // same-page link (e.g. the active nav item) — no reload, no swipe
  if(url.pathname===location.pathname) return;
  e.preventDefault();
  const fi = NAV_ORDER.indexOf(pageFile(location.href)), ti = NAV_ORDER.indexOf(pageFile(url.href));
  // navigate at the exact end of the outgoing transition (340ms slide /
  // 260ms fade) so the page is never cut mid-motion; reduced-motion collapses
  // those transitions to .01ms, so leave without waiting
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let delay = reduce ? 0 : 260;
  if(fi >= 0 && ti >= 0 && fi !== ti){
    const dir = ti > fi ? "fwd" : "back";
    try{ sessionStorage.setItem("strv1z_dir", dir); }catch(err){}
    document.body.classList.add(dir === "fwd" ? "leaving-fwd" : "leaving-back");
    delay = reduce ? 0 : 340;
  } else {
    try{ sessionStorage.removeItem("strv1z_dir"); }catch(err){}
    document.body.classList.add("leaving");
  }
  setTimeout(()=>{ location.href=a.getAttribute("href"); }, delay);
});
// bfcache restore: never leave the page stuck mid-"leaving" (invisible)
window.addEventListener("pageshow", ()=>{ document.body.classList.remove("leaving","leaving-fwd","leaving-back"); });
window.addEventListener("load", ()=>{
  if(location.hash){ const t=document.querySelector(location.hash); if(t) setTimeout(()=>t.scrollIntoView({behavior:"instant"}),120); }
});

// featured scroll-tilted-grid (vanilla compat — replaces old auto-scroll strip)
const FEATURED = [
  { src:"images/feat-1.l.jpg", fb:"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1000&auto=format&fit=crop", alt:"Persona Gold — grunge anime poster by strv1z", title:"Persona Gold", client:"Personal project", sub:"2025" },
  { src:"images/feat-2.l.jpg", fb:"https://images.unsplash.com/photo-1512496015851-a90fb38ba796?q=80&w=1000&auto=format&fit=crop", alt:"Egress — pale collage poster by strv1z", title:"Egress", client:"Personal project", sub:"2025" },
  { src:"https://images.unsplash.com/photo-1568557412756-7d219873dd11?w=900&q=80&auto=format&fit=crop", alt:"Retro Arcade brand poster", title:"Retro Arcade", client:"Personal project", sub:"2024" },
  { src:"https://images.unsplash.com/photo-1624344965194-6aa6729ad832?w=900&q=80&auto=format&fit=crop", alt:"Sunset Records gig poster", title:"Sunset Records", client:"Personal project", sub:"2024" },
  { src:"https://images.unsplash.com/photo-1633382148761-d56d55cee3cd?w=900&q=80&auto=format&fit=crop", alt:"Grotesk type specimen poster", title:"Grotesk Spec", client:"Personal project", sub:"2023" },
  { src:"https://images.unsplash.com/photo-1514906689926-25ba6dcb584b?w=900&q=80&auto=format&fit=crop", alt:"Fern and Co brand poster", title:"Fern & Co", client:"Personal project", sub:"2024" },
];
// ============================================================
// RESPONSIVE IMAGES
// ------------------------------------------------------------
// Posters listed in RESP_SRC get <picture> markup with resized tiers.
// To optimize ANOTHER poster: generate <base>.640/1100/1800.webp and
// <base>.640/1100.jpg into images/, then add its ".l.jpg" path here.
// Anything else (Unsplash-hosted works, plain images) renders as a
// normal <img>, unchanged.
// Tiers:  640 = grid cards / phone   1100 = desktop + retina cards
//         1800 = lightbox at retina (WebP) / the original .l.jpg (JPEG)
// sizes:  written per call site to the width that slot actually paints.
// ============================================================
const RESP_SRC = new Set(["images/feat-1.l.jpg","images/feat-2.l.jpg"]);
// slot -> the width that slot actually paints. Verified against the CSS:
//   tilt   .tilted is a 2-col grid capped at 88rem  => tile ≈ (min(vw,1408)-84)/2
//   card   .wgrid is 2-col under 1000px, 4-col above
//   lightbox .pv is min(1200px,100%) with a 360px rail => art column ≈ 560px
//   peek   .workPeek is a fixed 300px hover card
const IMG_SIZES = {
  tilt:     "(max-width:767px) 50vw, 48vw",
  card:     "(max-width:767px) 46vw, (max-width:1000px) 48vw, 24vw",
  lightbox: "(max-width:767px) calc(100vw - 112px), 560px",
  peek:     "300px",
  layer:    "(max-width:767px) 250px, 420px",
};
const RESP_TIERS = [640,1100,1800]; // <base>.640/1100/1800.webp + .jpg
function respSets(src){
  const base = src.replace(/\.l\.jpg$/, "");
  return {
    base,
    webp: RESP_TIERS.map(w=>`${base}.${w}.webp ${w}w`).join(", "),
    // the 1800 JPEG is the untouched original, not a <base>.1800.jpg
    jpg:  [`${base}.640.jpg 640w`, `${base}.1100.jpg 1100w`, `${src} 1800w`].join(", "),
    mid:  `${base}.1100.jpg`,
    webpMid: `${base}.1100.webp`,
  };
}
// Can this browser decode WebP? Probed once via canvas; guards the preloaders
// so we never download a JPEG for something that will be painted as WebP.
const WEBP_OK = (()=>{
  try{ return document.createElement("canvas").toDataURL("image/webp").indexOf("data:image/webp") === 0; }
  catch(e){ return false; }
})();
// Both preloaders exist for the lightbox, so resolve the tier that slot really
// paints: 560px slot * DPR, snapped up to the next tier — mirroring the browser's
// srcset rule. At DPR 1 that is the 640 tier (~110 KB); warming the 1100 tier
// instead would download ~250 KB that the lightbox never displays.
const LB_TIER = (()=>{
  const need = 560 * (window.devicePixelRatio || 1);
  return RESP_TIERS.find(w => w >= need) || RESP_TIERS[RESP_TIERS.length - 1];
})();
function posterURL(src){
  if(!RESP_SRC.has(src)) return src;
  const s = respSets(src);
  return WEBP_OK ? `${s.base}.${LB_TIER}.webp` : s.mid;
}
function responsivePic(src, slot, fb, attrs){
  const sizes = IMG_SIZES[slot] || slot;
  if(!RESP_SRC.has(src)) return `<img src="${src}"${fb?` onerror="this.onerror=null;this.src='${fb}'"`:""} ${attrs}>`;
  const s = respSets(src);
  return `<picture>`
    + `<source type="image/webp" srcset="${s.webp}" sizes="${sizes}">`
    + `<img src="${s.mid}" srcset="${s.jpg}" sizes="${sizes}" width="1800" height="2400" onerror="this.onerror=null;this.src='${fb||src}'" ${attrs}>`
    + `</picture>`;
}
// JS-driven <img> (lightbox + hover peek): same tiers, set imperatively.
function setImg(el, src, fb, slot){
  if(!el) return;
  const sizes = IMG_SIZES[slot] || slot || "";
  const pic = el.parentElement && el.parentElement.tagName === "PICTURE" ? el.parentElement : null;
  const source = pic ? pic.querySelector("source") : null;
  el.onerror = function(){ this.onerror = null; this.src = fb || src; };
  if(!RESP_SRC.has(src)){
    if(source){ source.removeAttribute("srcset"); source.removeAttribute("sizes"); }
    el.removeAttribute("srcset"); el.removeAttribute("sizes");
    el.removeAttribute("width"); el.removeAttribute("height");
    el.src = src;
    return;
  }
  const s = respSets(src);
  // order matters: assigning srcset makes the browser resolve a candidate
  // immediately using the sizes *currently* in effect. Setting sizes first
  // (and src, the no-srcset fallback, before both) keeps that single
  // resolution to one request instead of fetching two tiers.
  if(source){ source.type = "image/webp"; source.sizes = sizes; source.srcset = s.webp; }
  el.src = s.mid; el.sizes = sizes; el.width = 1800; el.height = 2400;
  el.srcset = s.jpg;
}
const tilted = $("tiltedGrid");
if(tilted){
  // .tilted is a 2-col grid capped at 88rem => tile ≈ (min(vw,1408) - 84)/2
  tilted.innerHTML = FEATURED.map((f,i)=>`<figure data-tilt="${i}"><div class="tile">${responsivePic(f.src,"tilt",f.fb,`alt="${f.alt}" loading="${i<2?"eager":"lazy"}"`)}</div><div class="cap"><span>${f.title}</span><span>${f.sub}</span></div></figure>`).join("");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tiles = [...tilted.querySelectorAll(".tile")];
  function tilt(){
    if(reduce) return;
    tiles.forEach((el,i)=>{
      const r = el.getBoundingClientRect();
      const travel = innerHeight + r.height;
      const pos = Math.min(1, Math.max(0, (innerHeight - r.top) / travel));
      const dist = Math.abs(pos - .5) * 2;
      const signed = (pos - .5) * 2;
      const eased = dist * dist * (3 - 2 * dist);
      const side = i % 2 === 0 ? -1 : 1;
      el.style.transform = `translate3d(${side*eased*10}%, ${-signed*eased*14}px, 0) rotateX(${-signed*14}deg) rotateZ(${side*signed*2}deg)`;
      el.style.filter = `blur(${eased*5}px) brightness(${1-eased*.4})`;
    });
  }
  let ticking = false;
  addEventListener("scroll", ()=>{ if(!ticking){ ticking = true; requestAnimationFrame(()=>{ tilt(); ticking = false; }); } }, {passive:true});
  addEventListener("resize", tilt); tilt();
}

// ============================================================
// ★ EDIT YOUR WORK HERE — add / remove / reorder posters freely
// Each entry needs: title, cat1, cat2, year, img
// Optional: fb (fallback image URL), dims (print size), desc, process
//
// ★ VARIANTS (extra images per work, shown as VERSION 01/02/… pills):
//   Add a "variants" list to any entry, e.g.
//   variants: [
//     { label:"VERSION 01", img:"images/my-poster.jpg" },
//     { label:"VERSION 02", img:"images/my-poster-detail.jpg" },
//   ]
//   Without "variants", the preview shows the main img as VERSION 01.
//   Drop image files into the "images/" folder first.
// Images: drop files into the "images/" folder, e.g. img:"images/my-poster.jpg"
// To add a poster, copy the template line, paste it, fill in your details.
// Numbering (01, 02…) and the counter update automatically.
// ============================================================
// TEMPLATE:
// { title:"My Poster", cat1:"Grunge", cat2:"Poster", year:"2026", img:"images/my-poster.jpg", fb:"", dims:"3600 × 4500 PX", desc:"One-line description.", process:["Step one","Step two"], variants:[{ label:"VERSION 01", img:"images/my-poster.jpg" },{ label:"VERSION 02", img:"images/my-poster-detail.jpg" }] },
const WORKS = [
  { title:"Persona Gold", client:"Personal project", cat1:"Grunge", cat2:"Poster", format:"posters", year:"2025", w:1800,h:2400, dims:"3600 × 4500 PX", img:"images/feat-1.l.jpg", fb:"https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=900&auto=format&fit=crop", desc:"Gold-foil grunge poster built around a single heavyweight portrait and hand-set type. Grain, tears and misregistration kept in on purpose.", process:["Sketch + reference board","Custom type setting","Texture + distress pass","Print + social export"] },
  { title:"Egress", client:"Personal project", cat1:"Type", cat2:"Poster", format:"posters", year:"2025", w:1800,h:2400, dims:"3600 × 4500 PX", img:"images/feat-2.l.jpg", fb:"https://images.unsplash.com/photo-1512496015851-a90fb38ba796?q=80&w=900&auto=format&fit=crop", desc:"Pale collage study in restraint — soft paper tones, one quiet grid, minimal type doing maximal work.", process:["Collage studies","Grid + type system","Paper texture grade","Print + social export"] },
  { title:"Retro Arcade", client:"Personal project", cat1:"Brand", cat2:"Poster", format:"banners", year:"2024", dims:"3600 × 4500 PX", img:"https://images.unsplash.com/photo-1568557412756-7d219873dd11?w=900&q=80&auto=format&fit=crop", desc:"Neon arcade identity piece — lockup, poster and color system for a fictional retro venue.", process:["Lockup sketches","Neon color system","Poster application","Brand sheet export"] },
  { title:"Sunset Records", client:"Personal project", cat1:"Gig", cat2:"Poster", format:"banners", year:"2024", dims:"3600 × 4500 PX", img:"https://images.unsplash.com/photo-1624344965194-6aa6729ad832?w=900&q=80&auto=format&fit=crop", desc:"Gig poster in warm sunset grain — bold grotesk over heat-toned photography.", process:["Photo treatment","Grotesk setting","Grain + color grade","Print + social export"] },
  { title:"Grotesk Spec", client:"Personal project", cat1:"Type", cat2:"Poster", format:"layouts", year:"2023", dims:"3600 × 4500 PX", img:"https://images.unsplash.com/photo-1633382148761-d56d55cee3cd?w=900&q=80&auto=format&fit=crop", desc:"Twelve-weight type specimen sheet — grid notes, sizes and print-sharp setting for designers.", process:["Weight survey","Grid construction","Specimen setting","A2 print export"] },
  { title:"Fern & Co", client:"Personal project", cat1:"Brand", cat2:"Poster", format:"layouts", year:"2024", dims:"3600 × 4500 PX", img:"https://images.unsplash.com/photo-1514906689926-25ba6dcb584b?w=900&q=80&auto=format&fit=crop", desc:"Small brand poster pack — logo lockup, poster and a one-page mini guideline.", process:["Lockup + palette","Poster design","Mini guideline","Vector + print export"] },
  // Add new works below — drop images in images/ folder
  { title:"New Work", client:"Personal project", cat1:"Poster", cat2:"Design", format:"posters", year:"2026", dims:"3600 × 4500 PX", img:"https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=900&auto=format&fit=crop", fb:"", desc:"Add your description here.", process:["Concept","Design","Final Export"] },
];
(function(){
  const wg = $("workGrid"), wl = $("workList");
  if(!wg || !wl) return;
  // format filter (driven by the category fan-cards below; "all" default)
  let workFilter = "all";
  function renderWorks(){
    // chronological — oldest first, newest last (original indices kept so popups stay stable)
    const list = WORKS.map((w,i)=>({w,i})).filter(x=>workFilter==="all"||x.w.format===workFilter)
      .sort((a,b)=>(parseInt(a.w.year,10)||0)-(parseInt(b.w.year,10)||0));
    if($("workCount")) $("workCount").textContent = String(list.length).padStart(2,"0") + " / " + String(WORKS.length).padStart(2,"0");
    wg.innerHTML = list.map(({w,i},pos)=>`
    <button type="button" class="wcard" data-work="${i}" aria-label="${w.title} — view details"><span class="wcard-media">${responsivePic(w.img,"card",w.fb,`alt="${w.title}" loading="${pos<4?"eager":"lazy"}"${w.w?` width="${w.w}" height="${w.h}"`:""}`)}<span class="wcard-hover"><span class="n">${String(pos+1).padStart(2,"0")} / ${String(list.length).padStart(2,"0")}</span><span class="t">${w.title}</span><span>${w.cat1} · ${w.cat2} · ${w.year}</span></span></span></button>`).join("");
    wl.innerHTML = list.map(({w,i},pos)=>`
    <button type="button" class="wrow" data-work="${i}"><span class="cats"><span>${w.cat1}</span><span>${w.cat2}</span></span><h3>${w.title}</h3><span class="yr">${w.year}</span><span class="n">${String(pos+1).padStart(2,"0")}</span></button>`).join("");
    if(typeof revealScan === "function") revealScan();
  }
  renderWorks();
  // pick up a format handed over from another page's nav dropdown
  let pendingFilter = null;
  try{ pendingFilter = sessionStorage.getItem("strv1z.workFilter"); }catch(e){}
  if(pendingFilter){
    sessionStorage.removeItem("strv1z.workFilter");
    if(pendingFilter !== "all"){
      workFilter = pendingFilter;
      renderWorks();
      setTimeout(()=>smoothTo("#workIndex"), 80);
    }
  }
  // project preview — reference-style detail: poster stage + caption below.
  // Colours are sampled from the poster itself (canvas), cached per source;
  // the fallback palette keeps the row populated if sampling is blocked (CORS).
  const COLOUR_CACHE = {};
  const COLOUR_FALLBACK = ["#141B20","#E8E6DF","#B9BDC2","#34414A","#6E5D4F"];
  let colourToken = 0;
  function thumbURL(src){ return RESP_SRC.has(src) ? src.replace(/\.l\.jpg$/,".640.jpg") : src; }
  function renderColours(hexes){
    const box = $("workColours"); if(!box) return;
    box.innerHTML = hexes.map(h=>`<button type="button" class="pv-swatch" data-hex="${h}" title="${h} — click to copy" aria-label="Copy colour ${h}" style="background:${h}"></button>`).join("");
  }
  function sampleColours(im){
    const c = document.createElement("canvas"); c.width = 48; c.height = 64;
    const ctx = c.getContext("2d",{willReadFrequently:true}); if(!ctx) return COLOUR_FALLBACK;
    ctx.drawImage(im,0,0,c.width,c.height);
    const d = ctx.getImageData(0,0,c.width,c.height).data;
    const buckets = new Map();
    for(let p=0;p<d.length;p+=16){
      if(d[p+3]<200) continue;
      const r=d[p], g=d[p+1], b=d[p+2], key=((r>>5)<<10)|((g>>5)<<5)|(b>>5);
      let bk = buckets.get(key); if(!bk){ bk={r:0,g:0,b:0,n:0}; buckets.set(key,bk); }
      bk.r+=r; bk.g+=g; bk.b+=b; bk.n++;
    }
    const sorted = [...buckets.values()].sort((a,b)=>b.n-a.n).map(bk=>({r:Math.round(bk.r/bk.n),g:Math.round(bk.g/bk.n),b:Math.round(bk.b/bk.n)}));
    const hex = o=>"#"+[o.r,o.g,o.b].map(v=>v.toString(16).padStart(2,"0")).join("").toUpperCase();
    const pick = [];
    for(const minD of [96,56,28]){
      for(const col of sorted){
        if(pick.length>=5) break;
        if(pick.some(p=>{ const dr=p.r-col.r,dg=p.g-col.g,db=p.b-col.b; return dr*dr+dg*dg+db*db<minD*minD; })) continue;
        pick.push(col);
      }
      if(pick.length>=5) break;
    }
    return pick.length ? pick.map(hex) : COLOUR_FALLBACK;
  }
  function extractColours(src){
    const full = posterURL(src); const token = ++colourToken;
    if(COLOUR_CACHE[full]){ renderColours(COLOUR_CACHE[full]); return; }
    const im = new Image(); if(/^https?:\/\//.test(full)) im.crossOrigin = "anonymous";
    im.onload = ()=>{ if(token!==colourToken) return; let hexes; try{ hexes = sampleColours(im); }catch(e){ hexes = COLOUR_FALLBACK; } COLOUR_CACHE[full]=hexes; renderColours(hexes); };
    im.onerror = ()=>{ if(token===colourToken) renderColours(COLOUR_FALLBACK); };
    im.src = full;
  }
  function syncGlow(src){ const g = $("workGlow"); if(g){ const gs = posterURL(src); if(g.getAttribute("src")!==gs) g.src = gs; } }
  // --pw (poster display width) drives caption/close/nav alignment in styles.css;
  // refresh it on every media load and on resize so the frame stays even per poster
  function syncPosterWidth(){
    const box = document.querySelector("#workModal .pv"), media = $("workMedia");
    if(!box || !media) return;
    /* offsetWidth (layout size) not getBoundingClientRect: the open animation
       scales .pv from .985, which would undersize --pw by 1.5% permanently */
    const apply = ()=>{
      if(!media.naturalWidth) return;
      box.style.setProperty("--pw", Math.round(media.offsetWidth || media.getBoundingClientRect().width) + "px");
      const nat = media.naturalWidth / media.naturalHeight;
      box.classList.toggle("is-landscape", nat > 1.2 && nat < 2.0);
    };
    if(media.complete && media.naturalWidth) apply();
    if(!media.dataset.pwBound){
      media.dataset.pwBound = "1";
      media.addEventListener("load", apply);
      if(window.ResizeObserver) new ResizeObserver(apply).observe(media);
    }
  }
  window.addEventListener("resize", syncPosterWidth, {passive:true});
  // poster zoom (+ toolbar button / click poster): scale up, drag to pan, reset per poster
  let posterZoomed = false, panX = 0, panY = 0, panDrag = null;
  function setZoom(on){
    posterZoomed = on; if(!on){ panX = 0; panY = 0; }
    const box = document.querySelector("#workModal .pv");
    if(box){ box.classList.toggle("zoomed", on); box.style.setProperty("--zx", panX + "px"); box.style.setProperty("--zy", panY + "px"); }
    const zb = $("pvBarZoom"); if(zb) zb.setAttribute("aria-pressed", String(on));
  }
  // fade transition: poster fades out, swaps at full fade, fades back in
  let fadeTimer = 0;
  function fadeTransition(midFn){
    const box = document.querySelector("#workModal .pv");
    if(!box || matchMedia("(prefers-reduced-motion: reduce)").matches){ if(midFn) midFn(); return; }
    clearTimeout(fadeTimer);
    box.classList.add("fading");
    fadeTimer = setTimeout(()=>{ if(midFn) midFn(); box.classList.remove("fading"); }, 300);
  }
  function fadeIn(){
    const media = $("workMedia");
    if(!media || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    media.style.transition = "none"; media.style.opacity = "0";
    requestAnimationFrame(()=>requestAnimationFrame(()=>{ media.style.transition = ""; media.style.opacity = ""; }));
  }
  function openWork(i, quiet){
    const w = WORKS[i]; if(!w || !$("workModal")) return;
    openWorkIdx = i;
    setZoom(false); panDrag = null;
    // variants: extra images per work (defaults to the main image)
    const vs = (w.variants && w.variants.length) ? w.variants : [{ label:"VERSION 01", img:w.img, fb:w.fb }];
    const media = $("workMedia");
    function showVariant(v){
      const it = vs[v] || vs[0];
      if(media){ setImg(media, it.img, it.fb||w.fb, "lightbox"); media.alt = w.title + " — " + it.label; }
      syncGlow(it.img); syncPosterWidth(); extractColours(it.img);
      document.querySelectorAll("#workVariants button").forEach((x,xi)=>x.classList.toggle("on", xi === v));
    }
    if($("workVariants")) $("workVariants").innerHTML = vs.map((v,vi)=>`<button type="button" data-v="${vi}">${v.label}</button>`).join("");
    // variants row only exists for multi-version pieces
    const multi = vs.length > 1;
    if($("workVariantsLabel")) $("workVariantsLabel").hidden = !multi;
    if($("workVariants")) $("workVariants").hidden = !multi;
    showVariant(0);
    if($("workTitle")) $("workTitle").textContent = w.title;
    // caption: centred title (above), then dimensions · date · palette row below
    if($("workDims")) $("workDims").textContent = w.dims || "";
    if($("workDate")) $("workDate").textContent = w.year || "";
    const m = $("workModal");
    if(!m.classList.contains("open")) lastOpener = document.activeElement;
    m.classList.remove("closing"); m.classList.add("open"); m.setAttribute("aria-hidden","false");
    lockScroll(true);
    const pvBox = m.querySelector(".pv");
    if(pvBox && !quiet){
      pvBox.classList.remove("go"); void pvBox.offsetWidth;
      const kick = ()=>{ pvBox.classList.add("go"); const x=$("workClose"); if(x){ try{ x.focus({preventScroll:true}); }catch(e){} } fadeIn(); };
      requestAnimationFrame(()=>requestAnimationFrame(kick));
      setTimeout(()=>{ if(!pvBox.classList.contains("go")) kick(); }, 350);
    }
  }
  let openWorkIdx = -1, lastOpener = null;
  if($("workVariants")) $("workVariants").addEventListener("click", e=>{
    const b = e.target.closest("button"); if(!b || openWorkIdx < 0) return;
    const w = WORKS[openWorkIdx]; if(!w) return;
    const vs = (w.variants && w.variants.length) ? w.variants : [{ label:"VERSION 01", img:w.img, fb:w.fb }];
    const it = vs[+b.dataset.v] || vs[0];
    fadeTransition(()=>{
      const media = $("workMedia");
      if(media){ setImg(media, it.img, it.fb||w.fb, "lightbox"); media.alt = w.title + " — " + it.label; }
      syncGlow(it.img); syncPosterWidth(); extractColours(it.img);
    });
    document.querySelectorAll("#workVariants button").forEach(x=>x.classList.toggle("on", x === b));
  });
  // colour swatches copy their hex
  if($("workColours")) $("workColours").addEventListener("click", e=>{
    const b = e.target.closest("[data-hex]"); if(!b) return;
    try{ if(navigator.clipboard) navigator.clipboard.writeText(b.dataset.hex); }catch(err){}
    const old = b.title; b.title = "Copied " + b.dataset.hex;
    setTimeout(()=>{ b.title = old; }, 1200);
  });
  // bottom viewer toolbar (only rendered inside the open modal): prev / next / zoom / link / shuffle / close
  if($("pvBarPrev")) $("pvBarPrev").addEventListener("click", ()=>stepWork(-1));
  if($("pvBarNext")) $("pvBarNext").addEventListener("click", ()=>stepWork(1));
  if($("pvBarClose")) $("pvBarClose").addEventListener("click", closeWork);
  if($("pvBarZoom")) $("pvBarZoom").addEventListener("click", ()=>setZoom(!posterZoomed));
  if($("pvBarShuffle")) $("pvBarShuffle").addEventListener("click", ()=>{
    if(!WORKS.length || WORKS.length < 2) return;
    let n = openWorkIdx;
    while(n === openWorkIdx) n = Math.floor(Math.random() * WORKS.length);
    fadeTransition(()=>openWork(n, true));
  });
  if($("pvBarLink")) $("pvBarLink").addEventListener("click", async ()=>{
    const b = $("pvBarLink"), old = b.title;
    let ok = false, urlText = "";
    try{
      const u = new URL(location.href);
      u.search = ""; u.hash = "";
      u.searchParams.set("work", String(openWorkIdx));
      urlText = u.toString();
      if(navigator.clipboard && navigator.clipboard.writeText){ await navigator.clipboard.writeText(urlText); ok = true; }
    }catch(e){}
    if(!ok && urlText){
      try{
        const ta = document.createElement("textarea");
        ta.value = urlText; ta.style.position = "fixed"; ta.style.opacity = "0"; ta.style.pointerEvents = "none";
        document.body.appendChild(ta); ta.select();
        ok = document.execCommand("copy");
        ta.remove();
      }catch(e){}
    }
    b.title = ok ? "Link copied" : "Copy failed";
    setTimeout(()=>{ b.title = old; }, 1400);
  });
  // zoom pan: drag the poster while zoomed; click poster toggles zoom in/out
  // (a drag that actually panned suppresses the click that follows pointerup)
  (function(){
    const art = document.querySelector("#workModal .pv-art"); if(!art) return;
    let suppressClick = false;
    const clampPan = ()=>{
      panX = Math.max(-320, Math.min(320, panX)); panY = Math.max(-240, Math.min(240, panY));
      const box = document.querySelector("#workModal .pv");
      if(box){ box.style.setProperty("--zx", panX + "px"); box.style.setProperty("--zy", panY + "px"); }
    };
    art.addEventListener("pointerdown", e=>{
      suppressClick = false;
      if(!posterZoomed) return;
      panDrag = {x:e.clientX, y:e.clientY, panX, panY, moved:false};
      art.classList.add("panning");
      try{ art.setPointerCapture(e.pointerId); }catch(err){}
    });
    art.addEventListener("pointermove", e=>{
      if(!panDrag) return;
      const dx = e.clientX - panDrag.x, dy = e.clientY - panDrag.y;
      if(Math.abs(dx) + Math.abs(dy) > 6) panDrag.moved = true;
      panX = panDrag.panX + dx;
      panY = panDrag.panY + dy;
      clampPan();
    });
    const endPan = ()=>{
      if(panDrag && panDrag.moved) suppressClick = true;
      panDrag = null; art.classList.remove("panning");
    };
    art.addEventListener("pointerup", endPan);
    art.addEventListener("pointercancel", endPan);
    art.addEventListener("click", e=>{
      if(suppressClick){ suppressClick = false; return; }
      /* contains() not closest("img"): pointer capture retargets the click to art itself */
      if(art.contains(e.target)) setZoom(!posterZoomed);
    });
  })();
  // deep link: works.html?work=<index> opens that poster directly (toolbar copy-link target)
  try{
    const qw = new URLSearchParams(location.search).get("work");
    if(qw !== null && WORKS[+qw]) openWork(+qw);
  }catch(e){}
  // lightbox stepping — fade transition; swaps the poster at full fade
  function stepWork(d){
    if(!WORKS.length) return;
    const next = (openWorkIdx + d + WORKS.length) % WORKS.length;
    // preload neighbors so the next image is likely decoded already
    [WORKS[next+1],WORKS[next-1]].forEach(n=>{ if(n && n.img){ const im = new Image(); im.src = posterURL(n.img); } });
    fadeTransition(()=>openWork(next, true));
  }
  // lightbox swipe — horizontal drag steps works, vertical scroll untouched
  (function(){
    const box = document.querySelector("#workModal .pv"); if(!box) return;
    let sx = 0, sy = 0;
    box.addEventListener("touchstart", e=>{ const t = e.touches[0]; sx = t.clientX; sy = t.clientY; }, {passive:true});
    box.addEventListener("touchend", e=>{
      const t = e.changedTouches[0]; const dx = t.clientX - sx, dy = t.clientY - sy;
      if(!posterZoomed && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) stepWork(dx < 0 ? 1 : -1);
    }, {passive:true});
  })();
  function closeWork(){
    const m = $("workModal"); if(!m || !m.classList.contains("open")) return;
    const pvBox = m.querySelector(".pv"); if(pvBox) pvBox.classList.remove("go");
    // fade the backdrop + pop the card in one pass (open removed immediately)
    m.classList.add("closing"); m.classList.remove("open"); m.setAttribute("aria-hidden","true");
    lockScroll(false);
    if(lastOpener && document.contains(lastOpener)){ try{ lastOpener.focus({preventScroll:true}); }catch(e){} }
    lastOpener = null;
    setTimeout(()=>m.classList.remove("closing"), 320);
  }
  document.addEventListener("click", e=>{
    const card = e.target.closest("[data-work]");
    if(card && ($("workGrid") || $("workList"))){ openWork(+card.dataset.work); return; }
  });
  if($("workClose")) $("workClose").addEventListener("click", closeWork);
  if($("workModal")) $("workModal").addEventListener("click", e=>{ if(e.target.id === "workModal") closeWork(); });
  document.addEventListener("keydown", e=>{ if(e.key === "Escape") closeWork(); const m=$("workModal"); if(m && m.classList.contains("open")){ if(e.key === "ArrowLeft") stepWork(-1); if(e.key === "ArrowRight") stepWork(1); } });
  // focus trap — Tab cycles inside the open dialog
  document.addEventListener("keydown", e=>{
    if(e.key !== "Tab") return;
    const m = $("workModal"); if(!m || !m.classList.contains("open")) return;
    const f = [...m.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(el=>!el.disabled && el.offsetParent !== null);
    if(!f.length) return;
    const first = f[0], last = f[f.length-1];
    if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
    else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
  });
  document.querySelectorAll(".works-toggle .chip").forEach(ch=>ch.addEventListener("click", ()=>{
    document.querySelectorAll(".works-toggle .chip").forEach(c=>{ c.classList.remove("active"); c.setAttribute("aria-selected","false"); });
    ch.classList.add("active"); ch.setAttribute("aria-selected","true");
    const list = ch.dataset.view === "list";
    wl.hidden = !list; wg.hidden = list;
    if(typeof revealScan === "function") revealScan();
  }));
  // hover preview follows cursor (fine pointers only)
  if(matchMedia("(hover:hover) and (pointer:fine)").matches){
    const peek = $("workPeek");
    if(peek){
      const img = peek.querySelector("img");
      wl.addEventListener("mousemove", e=>{
        peek.style.left = Math.min(e.clientX + 24, innerWidth - 320) + "px";
        peek.style.top = Math.min(Math.max(e.clientY - 160, 80), innerHeight - 420) + "px";
      });
      wl.addEventListener("mouseover", e=>{
        const row = e.target.closest(".wrow"); if(!row || !wl.contains(row)) return;
        const w = WORKS[+row.dataset.work]; if(!w) return;
        if(img.dataset.k === row.dataset.work && peek.classList.contains("on")) return;
        img.dataset.k = row.dataset.work;
        setImg(img, w.img, w.fb, "peek"); peek.classList.add("on");
      });
      wl.addEventListener("mouseleave", ()=>{ peek.classList.remove("on"); img.dataset.k = ""; });
    }
  }
  if(typeof revealScan === "function") revealScan();
  // expose the filter driver so the nav dropdown (bound on every page) can drive it
  // index bar + show-all — label tracks the active filter with real counts
  function updateIndexUI(){
    const label = $("formatLabel"), all = $("showAll");
    const n = workFilter === "all" ? WORKS.length : WORKS.filter(w=>w.format===workFilter).length;
    const name = workFilter === "all" ? "ALL" : workFilter.toUpperCase();
    if(label) label.textContent = name + " / " + String(n).padStart(2,"0");
    if(all) all.hidden = workFilter === "all";
  }
  window.__strv1zWorks = { setFilter(f){
    workFilter = f;
    document.querySelectorAll("#catRow .cat").forEach(x=>{
      const on = x.dataset.format === f;
      x.classList.toggle("open", on);
      x.setAttribute("aria-pressed", String(on));
    });
    renderWorks();
    updateIndexUI();
  } };
  // category fan-cards: fan open on click, filter the grid, click again for all
  (function(){
    const row = $("catRow"); if(!row) return;
    const cards = [...row.querySelectorAll(".cat")];
    cards.forEach(c=>{
      const n = WORKS.filter(w=>w.format===c.dataset.format).length;
      const cc = c.querySelector(".cat-count"); if(cc) cc.textContent = String(n).padStart(2,"0");
    });
    if(pendingFilter && pendingFilter !== "all"){
      cards.forEach(x=>{
        const on = x.dataset.format === pendingFilter;
        x.classList.toggle("open", on);
        x.setAttribute("aria-pressed", String(on));
      });
    }
    cards.forEach(c=>c.addEventListener("click", ()=>{
      const next = c.classList.contains("open") ? "all" : c.dataset.format;
      workFilter = next;
      cards.forEach(x=>{ const on = x.dataset.format===next; x.classList.toggle("open", on); x.setAttribute("aria-pressed", on); });
      const grid = $("workGrid");
      const apply = ()=>{ renderWorks(); updateIndexUI(); };
      if(grid && matchMedia("(max-width:767px)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches){
        grid.classList.add("fading");
        setTimeout(()=>{ apply(); requestAnimationFrame(()=>grid.classList.remove("fading")); setTimeout(()=>grid.classList.remove("fading"), 600); }, 200);
      } else apply();
      if(next !== "all"){ const idx = $("workIndex"); if(idx) smoothTo("#workIndex"); }
    }));
    // show-all resets from the index bar (no scroll — the grid is already in view)
    if($("showAll")) $("showAll").addEventListener("click", ()=>{
      workFilter = "all";
      cards.forEach(x=>{ x.classList.remove("open"); x.setAttribute("aria-pressed", "false"); });
      renderWorks(); updateIndexUI();
    });
    // keyboard arrows move focus between folders
    row.addEventListener("keydown", e=>{
      if(e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const i = cards.findIndex(c=>c === document.activeElement || c.contains(document.activeElement));
      const n = (i + (e.key === "ArrowRight" ? 1 : -1) + cards.length) % cards.length;
      cards[n].focus(); e.preventDefault();
    });
    // dot indicators follow the scroller (IO primary, scroll-position fallback)
    (function(){
      const dots = [...document.querySelectorAll(".cat-dots button")];
      if(!dots.length) return;
      const setDot = i => dots.forEach((d,di)=>{ const on = di === i; d.classList.toggle("on", on); if(on) d.setAttribute("aria-current","true"); else d.removeAttribute("aria-current"); });
      const io = new IntersectionObserver(es=>{
        es.forEach(en=>{ if(!en.isIntersecting) return; setDot(cards.indexOf(en.target)); });
      }, {root: row, threshold:.6});
      cards.forEach(s=>io.observe(s));
      let lastDotT = 0;
      row.addEventListener("scroll", ()=>{
        const now = performance.now(); if(now - lastDotT < 120) return; lastDotT = now;
        const rr = row.getBoundingClientRect(), mid = rr.left + rr.width / 2;
        let best = 0, bestD = Infinity;
        cards.forEach((s,i)=>{ const b = s.getBoundingClientRect(); const d = Math.abs((b.left + b.width / 2) - mid); if(d < bestD){ bestD = d; best = i; } });
        setDot(best);
      }, {passive:true});
      setDot(0);
      dots.forEach((d,di)=>d.addEventListener("click", ()=>cards[di].scrollIntoView({inline:"center",block:"nearest",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"})));
    })();
    updateIndexUI();
  })();
  // warm the poster files so the popup opens without decode jank. posterURL
  // resolves the tier the lightbox will actually paint (560px slot x DPR) —
  // the 640 tier at DPR 1, not the 1800 original: same decode, ~1/6 the bytes.
  const warm = ()=>WORKS.forEach(w=>{ if(w.img){ const im = new Image(); im.src = posterURL(w.img); } });
  if("requestIdleCallback" in window) requestIdleCallback(warm); else setTimeout(warm, 1500);
})();
// nav dropdown — filters the grid on works.html, hands the filter over on other pages
document.querySelectorAll("#workDrop .work-drop-item").forEach(b=>b.addEventListener("click", ()=>{
  const f = b.dataset.format || "all";
  const api = window.__strv1zWorks;
  if(api && typeof api.setFilter === "function" && $("workGrid")){
    api.setFilter(f);
    smoothTo("#workIndex");
  }else{
    try{ sessionStorage.setItem("strv1z.workFilter", f); }catch(e){}
    location.href = "works.html";
  }
  // on touch the dropdown was opened by a tap — close it after picking
  document.querySelectorAll(".work-drop.open").forEach(d=>d.classList.remove("open"));
}));

// touch devices have no :hover — make the "Works" link itself open the
// dropdown: first tap opens it, second tap navigates. Outside tap / Esc close.
(function(){
  if(!matchMedia("(hover: none)").matches) return; // desktop keeps hover
  document.querySelectorAll('.work-nav > a[href="works.html"]').forEach(a=>{
    a.addEventListener("click", e=>{
      const drop = a.parentElement && a.parentElement.querySelector(".work-drop");
      if(!drop || drop.classList.contains("open")) return; // already open → follow the link
      e.preventDefault();
      document.querySelectorAll(".work-drop.open").forEach(d=>{ if(d !== drop) d.classList.remove("open"); });
      drop.classList.add("open");
    });
  });
  document.addEventListener("click", e=>{
    if(!e.target.closest(".work-nav"))
      document.querySelectorAll(".work-drop.open").forEach(d=>d.classList.remove("open"));
  });
  document.addEventListener("keydown", e=>{
    if(e.key === "Escape")
      document.querySelectorAll(".work-drop.open").forEach(d=>d.classList.remove("open"));
  });
})();

// works tape — gapless ticker: rebuild two identical halves so EACH covers the
// tape width (measured with live font metrics), keeping the -50% loop seamless
// at any viewport; speed held constant (~80px/s) via width-scaled duration
(function(){
  const track = $("tapeTrack"); if(!track || !track.parentElement) return;
  const UNIT = "SEE MORE.\u00A0";
  function unitW(){
    const s = document.createElement("span");
    s.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;";
    s.textContent = UNIT;
    track.appendChild(s);
    const w = s.offsetWidth || 90;
    s.remove();
    return w;
  }
  function build(){
    const tapeW = track.parentElement.clientWidth || innerWidth;
    const reps = Math.max(6, Math.ceil(tapeW / unitW()) + 1);
    track.textContent = "";
    for(let h = 0; h < 2; h++){
      const half = document.createElement("span");
      half.textContent = UNIT.repeat(reps);
      if(h) half.setAttribute("aria-hidden", "true");
      track.appendChild(half);
    }
    // constant scroll speed on every screen: duration follows half-width
    track.style.animationDuration = Math.max(8, (track.scrollWidth / 2) / 80).toFixed(1) + "s";
  }
  build();
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(build);
  let t = 0;
  addEventListener("resize", ()=>{ clearTimeout(t); t = setTimeout(build, 200); });
  // smooth hover pause — CSS play-state freezes mid-frame (erratic); eased
  // velocity glides to a halt on hover and back on leave (CSS anim = fallback)
  const tape = track.parentElement;
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
    track.style.animation = "none";
    const PX_PER_SEC = 80;
    let x = 0, cur = 1, goal = 1, last = 0;
    tape.addEventListener("pointerenter", ()=>{ goal = 0; });
    tape.addEventListener("pointerleave", ()=>{ goal = 1; });
    requestAnimationFrame(function tick(now){
      if(last){
        const dt = Math.min(0.05, (now - last) / 1000);
        cur += (goal - cur) * (1 - Math.pow(0.001, dt)); // frame-rate independent glide
        if(Math.abs(cur) > 0.0005){
          x -= cur * PX_PER_SEC * dt;
          const h = track.scrollWidth / 2 || 1;
          x = ((x % h) + h) % h; // wrap across the identical halves
          track.style.transform = "translate3d(" + (-x).toFixed(1) + "px,0,0)";
        }
      }
      last = now;
      requestAnimationFrame(tick);
    });
  }
})();

// works index — editorial rows with numbers (signature: hover shifts art, cursor names the project)
const grid = $("worksGrid");
if(grid) grid.innerHTML = POSTERS.map((p,i)=>`
  <div class="work rv" data-cursor="${String(i+1).padStart(2,"0")} — ${p.title}"><span class="work-index">${String(i+1).padStart(2,"0")}</span><div class="work-art" style="background:${p.bg}">${p.id}</div>
  <div class="work-meta"><div><h4>${p.title}</h4><p>${p.desc}</p></div>
  <a class="enq" href="index.html#contact">Buy →</a></div></div>`).join("");
// signature cursor label — quietly names the hovered project (rAF-throttled)
(function(){
  const label = $("cursorLabel"); if(!label) return;
  let pending = null, raf = 0;
  function apply(){
    raf = 0;
    const t = pending.target && pending.target.closest("[data-cursor]");
    if(t){ label.textContent = t.dataset.cursor; label.classList.add("on"); label.style.left = pending.clientX+"px"; label.style.top = pending.clientY+"px"; }
    else label.classList.remove("on");
  }
  document.addEventListener("mousemove", e=>{ pending = e; if(!raf) raf = requestAnimationFrame(apply); }, {passive:true});
})();
// reveal on scroll — rows enter at slightly different scales
(function(){
  const els = [...document.querySelectorAll(".rv")];
  if(!("IntersectionObserver" in window)){ els.forEach(el=>el.classList.add("in")); return; }
  const io = new IntersectionObserver(entries=>{
    entries.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target); } });
  }, {threshold:.12});
  els.forEach((el,i)=>{ el.style.transitionDelay = Math.min(i*60,300)+"ms"; io.observe(el); });
})();

// faq
const fl = $("faqList");
if(fl) fl.innerHTML = FAQS.map((f,i)=>`
  <div class="faq"><button type="button" aria-expanded="false"><span><span class="num">0${i+1}</span> &nbsp;${f[0]}</span><span class="plus" aria-hidden="true">+</span></button><div class="body"><div class="body-in">${f[1]}</div></div></div>`).join("");
document.addEventListener("click", e=>{
  const b = e.target.closest(".faq button");
  if(b){ const open = b.parentElement.classList.toggle("open"); b.setAttribute("aria-expanded", open); }
});

// notion-like quick-scroll sidebar for terms (guarded)
(function(){
  const nav = $("tocNav"); if(!nav) return;
  const mobileNav = $("tocNavMobile");
  const terms = [...document.querySelectorAll("#terms .term")];
  if(!terms.length) return;
  function addLink(targetId, label){
    const clean = label.trim().replace(/\s+/g," ").replace(/^(\d+)\s+(.*)$/, "$1 — $2");
    const mk = ()=>{
      const a = document.createElement("a");
      a.href = "#" + targetId;
      a.textContent = clean;
      a.title = clean;
      a.setAttribute("aria-label", clean);
      a.addEventListener("click", e=>{
        e.preventDefault();
        links.forEach(l=>l.classList.toggle("active", l.dataset.target===targetId));
        smoothTo("#"+targetId); history.replaceState(null,"","#"+targetId);
        const det = a.closest("details"); if(det) det.open = false;
      });
      a.dataset.target = targetId;
      return a;
    };
    nav.appendChild(mk());
    if(mobileNav) mobileNav.appendChild(mk());
  }
  terms.forEach((art,i)=>{
    if(!art.id) art.id = "t" + String(i+1).padStart(2,"0");
    const label = (art.querySelector("h3")||{}).textContent || ("Section "+(i+1));
    addLink(art.id, label);
  });
  const qr = $("quickref");
  if(qr){ if(!qr.id) qr.id = "quickref"; addLink("quickref", "Quick reference"); }
  const links = [...document.querySelectorAll("#tocNav a, #tocNavMobile a")];
  const spy = new IntersectionObserver(entries=>{
    entries.forEach(en=>{
      if(en.isIntersecting){
        links.forEach(l=>l.classList.toggle("active", l.getAttribute("href")==="#"+en.target.id));
      }
    });
  }, {rootMargin:"-30% 0px -60% 0px"});
  terms.forEach(t=>spy.observe(t));
})();

// contact form reveals only via "start a project" (guarded)
if($("startProjectBtn")) $("startProjectBtn").addEventListener("click", e=>{
  e.preventDefault();
  const box = $("contactForm"); if(!box) return;
  box.hidden = false;
  setTimeout(()=>smoothTo("#contactForm"), 60);
});

// reveal on scroll — every section fades in (guarded; re-runnable for dynamic grids)
function revealScan(){
  const els = [...document.querySelectorAll("section.sec, .term, .feat-sign, .tilted figure, .formbox, .wcard, .wrow")].filter(el=>!el.classList.contains("rv")&&!el.dataset.rvDone);
  if(!("IntersectionObserver" in window)){ els.forEach(el=>el.classList.add("in")); return; }
  els.forEach(el=>{ el.classList.add("rv"); el.dataset.rvDone = "1"; });
  const io = new IntersectionObserver(entries=>{
    entries.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target); } });
  }, {threshold:.1, rootMargin:"0px 0px -6% 0px"});
  document.querySelectorAll(".rv:not(.in)").forEach(el=>{
    if(el.dataset.rvSeen) return; el.dataset.rvSeen = "1";
    const sibs = el.parentElement ? [...el.parentElement.children].filter(c=>c.classList.contains("rv")) : [el];
    el.style.transitionDelay = Math.min(Math.max(0, sibs.indexOf(el))*70, 280)+"ms";
    io.observe(el);
  });
  // failsafe: never leave content invisible (e.g. observer stalls on some mobile browsers)
  function forceVisible(){
    document.querySelectorAll(".rv:not(.in)").forEach(el=>{
      const r = el.getBoundingClientRect();
      if(r.top < innerHeight * 0.92 && r.bottom > 0) el.classList.add("in");
    });
  }
  setTimeout(forceVisible, 900);
  setTimeout(()=>document.querySelectorAll(".rv:not(.in)").forEach(el=>el.classList.add("in")), 4000);
}
revealScan();

// booking delivery — Web3Forms when SITE.web3formsKey is set, mailto fallback.
// Posts {access_key, subject, ...fields}; status element shows the outcome.
async function sendBooking(data, statusEl, mailto){
  const done = msg=>{ if(statusEl) statusEl.textContent = msg; return true; };
  if(!SITE.web3formsKey){ location.href = mailto; return done("Opening your email app…"); }
  try{
    const r = await fetch("https://api.web3forms.com/submit", { method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify(Object.assign({ access_key:SITE.web3formsKey }, data)) });
    const j = await r.json().catch(()=>({}));
    if(r.ok && j.success !== false) return done("✓ Message sent — I reply within 24 hours.");
    return done("✕ Send failed — please use the email button instead.");
  }catch(e){ return done("✕ Network error — please use the email button instead."); }
}

// hello form
const hf = $("helloForm");
if(hf) hf.addEventListener("submit", async e=>{
  e.preventDefault();
  const fd = new FormData(hf);
  const btn = hf.querySelector('[type="submit"]');
  const data = { subject:`Booking — ${fd.get("name")} (${fd.get("ptype")})`, name:fd.get("name"), email:fd.get("email"), type:fd.get("ptype"), budget:fd.get("budget"), deadline:fd.get("deadline"), message:fd.get("msg") };
  const mailto = `mailto:${SITE.email}?subject=${encodeURIComponent("Project — "+fd.get("name"))}&body=${encodeURIComponent(`Name: ${fd.get("name")}\nEmail: ${fd.get("email")}\nType: ${fd.get("ptype")}\nBudget: ${fd.get("budget")}\nDeadline: ${fd.get("deadline")}\n\n${fd.get("msg")}`)}`;
  if(btn){ btn.disabled = true; btn.textContent = "Sending…"; }
  const ok = await sendBooking(data, $("helloStatus"), mailto);
  if(btn){ btn.disabled = false; btn.textContent = "Send Message →"; }
  if(ok && SITE.web3formsKey) hf.reset();
});

// split-text mask reveal — staggered character entrance (Framer-style).
// Applied to display titles + hero tagline; scroll-triggered, hero delayed past the loader.
(function(){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  function splitChars(el){
    if(!el || el.dataset.split) return;
    el.dataset.split = "1";
    // keep the original wording available to screen readers (chars are aria-hidden).
    // read from a clone so <br> becomes a real space — plain textContent would
    // splice multi-line headings together ("let's worktogether").
    const probe = el.cloneNode(true);
    probe.querySelectorAll("br").forEach(br => br.replaceWith(document.createTextNode(" ")));
    const spoken = (probe.textContent || "").replace(/\s+/g," ").trim();
    if(spoken) el.setAttribute("aria-label", spoken);
    let idx = 0;
    const out = [];
    // snapshot: childNodes is live, and the element branch below MOVES nodes out
    // of el — mutating it mid-loop would skip every following sibling.
    const nodes = [...el.childNodes];
    nodes.forEach(node=>{
      if(node.nodeType === 3){
        node.textContent.split("").forEach(ch=>{
          if(ch === " " || ch === "\n"){ out.push(document.createTextNode(" ")); return; }
          const m = document.createElement("span"); m.className = "split-mask"; m.setAttribute("aria-hidden","true");
          const c = document.createElement("span"); c.className = "split-ch"; c.style.setProperty("--i", idx++); c.textContent = ch;
          m.appendChild(c); out.push(m);
        });
      }
      else if(node.nodeName === "BR"){ out.push(node); }
      else { const m = document.createElement("span"); m.className = "split-mask"; node.classList.add("split-ch"); node.style.setProperty("--i", idx++); m.appendChild(node); out.push(m); }
    });
    el.replaceChildren(...out);
    el.classList.add("split-root");
  }
  const scrollTargets = [];
  document.querySelectorAll(".sec-title, .page-title, .cta-title, .archive-title, .hero-tagline").forEach(el=>{
    if(el.classList.contains("hero-tagline")) return;
    splitChars(el); scrollTargets.push(el);
  });
  if("IntersectionObserver" in window){
    const io = new IntersectionObserver(entries=>{
      entries.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target); } });
    }, {threshold:.3});
    scrollTargets.forEach(el=>io.observe(el));
  } else scrollTargets.forEach(el=>el.classList.add("in"));
  const hero = document.querySelector(".hero-tagline");
  if(hero){ splitChars(hero); setTimeout(()=>hero.classList.add("in"), 1150); }
})();

// floating contact pill - mobile only: hide on scroll down, return on scroll up
(function(){
  const pill = document.querySelector(".contact-pill"); if(!pill) return;
  const mq = matchMedia("(max-width: 640px)");
  let last = scrollY, ticking = false;
  function onScroll(){
    ticking = false;
    if(!mq.matches){ pill.classList.remove("hide"); last = scrollY; return; }
    const y = scrollY;
    if(y > 140 && y > last + 4) pill.classList.add("hide");
    else if(y < last - 4 || y <= 140) pill.classList.remove("hide");
    last = y;
  }
  addEventListener("scroll", ()=>{ if(!ticking){ ticking = true; requestAnimationFrame(onScroll); } }, {passive:true});
})();

// ============================================================
// homepage HUD (Mila Stone-style) — index.html only.
// Bubble gallery of WORKS around a centre circle, hover previews a work
// into the centre + now-showing card, click opens works.html?work=N.
// Index filters the ring by format; Menu opens the full-screen menu.
// ============================================================
(function(){
  const hud = document.querySelector(".hud"), stage = $("hudStage");
  if(!hud || !stage || !Array.isArray(WORKS) || !WORKS.length) return;

  // responsive tier for a slot (640 covers bubbles/thumbs, 1100 the centre circle)
  function hudURL(src, tier){
    if(!RESP_SRC.has(src)) return src;
    const base = src.replace(/\.l\.jpg$/, "");
    if(WEBP_OK) return base + "." + tier + ".webp";
    return tier === 640 ? base + ".640.jpg" : src;
  }
  const fallbackAttr = w => w.fb ? ` onerror="this.onerror=null;this.src='${w.fb}'"` : "";

  // ---- ring layout: even angles + fixed jitter → organic orbit, any count ----
  const JA = [0,-9,7,12,-6,10,-13], JR = [0,-1,2,5,-1,2,6], JD = [24,13,17,12,22,15,19];
  const N = WORKS.length, step = 360 / N;
  const slots = WORKS.map((w, i) => {
    const a = (-90 + i * step + JA[i % 7]) * Math.PI / 180;
    const r = 35 + JR[i % 7];
    const el = document.createElement("span");
    el.className = "bub-slot";
    el.style.setProperty("--x", (50 + r * Math.cos(a)).toFixed(2) + "%");
    el.style.setProperty("--y", (50 + r * Math.sin(a)).toFixed(2) + "%");
    el.style.setProperty("--d", JD[i % 7] + "%");
    const link = document.createElement("a");
    link.className = "bub";
    link.href = "works.html?work=" + i;
    link.style.setProperty("--i", i);
    link.style.setProperty("--fl", (6 + (i % 4)) + "s");
    link.setAttribute("aria-label", w.title + " — open work");
    link.innerHTML = `<img src="${hudURL(w.img, 640)}" alt="${w.title}" loading="${i < 4 ? "eager" : "lazy"}"${fallbackAttr(w)}>`;
    link.addEventListener("pointerenter", e => { if(e.pointerType !== "touch") preview(i); });
    link.addEventListener("focus", () => preview(i));
    el.appendChild(link);
    stage.appendChild(el);
    return el;
  });

  // ---- centre circle: crossfade between two stacked <img> layers ----
  const centerImgs = [...$("hudCenter").querySelectorAll("img")];
  let front = 0;
  function centerTo(i){
    const url = hudURL(WORKS[i].img, 1100);
    const back = centerImgs[1 - front];
    const show = () => {
      if(centerImgs[front] === back) return; // already swapped (cached + load race)
      back.classList.add("on");
      centerImgs[front].classList.remove("on");
      front = 1 - front;
    };
    if(back.getAttribute("src") === url){ show(); return; }
    back.onload = show;
    back.src = url;
    if(back.complete && back.naturalWidth) show();
  }

  // ---- now-showing card (bottom right) ----
  function nowTo(i){
    const w = WORKS[i];
    const im = $("hudNowImg");
    if(im){
      im.onerror = function(){ this.onerror = null; if(w.fb) this.src = w.fb; };
      im.src = hudURL(w.img, 640); im.alt = w.title;
    }
    const t = $("hudNowTitle"); if(t) t.textContent = "[" + String(i + 1).padStart(2,"0") + "] " + w.title;
    const s = $("hudNowSub"); if(s) s.textContent = [w.client, w.year].filter(Boolean).join(", ");
  }

  // ---- index filter + preview state ----
  const FORMATS = [["all","All"],["posters","Posters"],["banners","Banners"],["layouts","Layouts"]];
  let filter = "all", cur = -1;
  const match = i => filter === "all" || WORKS[i].format === filter;
  function refreshSlots(){
    slots.forEach((s, i) => s.classList.toggle("off", i === cur || !match(i)));
  }
  function preview(i){
    if(i === cur || !match(i)) return;
    cur = i;
    centerTo(i); nowTo(i); refreshSlots();
  }
  const idx = $("hudIndex");
  if(idx){
    idx.innerHTML = FORMATS.map(([f, label]) => {
      const n = f === "all" ? N : WORKS.filter(w => w.format === f).length;
      return `<li><button type="button" class="hud-idx-btn${f === filter ? " on" : ""}" data-f="${f}">${label} <b>[${String(n).padStart(2,"0")}]</b></button></li>`;
    }).join("");
    idx.addEventListener("click", e => {
      const b = e.target.closest(".hud-idx-btn"); if(!b) return;
      filter = b.dataset.f;
      idx.querySelectorAll(".hud-idx-btn").forEach(x => x.classList.toggle("on", x === b));
      if(!match(cur)){
        const first = WORKS.findIndex((w, i) => match(i));
        if(first >= 0){ cur = first; centerTo(first); nowTo(first); }
      }
      refreshSlots();
    });
  }
  // menu format counts
  FORMATS.slice(1).forEach(([f]) => {
    const el = $("mCount" + f.charAt(0).toUpperCase() + f.slice(1));
    if(el) el.textContent = "[" + String(WORKS.filter(w => w.format === f).length).padStart(2,"0") + "]";
  });

  // ---- stage size: fits between header and bottom rows, any viewport ----
  function sizeStage(){
    const h = hud.offsetHeight || innerHeight;
    stage.style.width = Math.max(220, Math.min(innerWidth * (innerWidth <= 899 ? 0.88 : 0.84), h - 300, 600)) + "px";
  }
  sizeStage();
  addEventListener("resize", sizeStage, {passive:true});

  // ---- live clock (local time + zone) ----
  function hudTick(){
    const t = new Date();
    const c = $("hudClock");
    if(c) c.textContent = t.toLocaleTimeString("en-GB", {hour12:false});
    const z = $("hudTz");
    if(z){
      let zone = "";
      try{ zone = new Intl.DateTimeFormat("en-GB", {timeZoneName:"short"}).formatToParts(t).find(p => p.type === "timeZoneName").value; }catch(e){}
      // some locales resolve the short name to a bare "GMT+5:30" — redundant with the offset
      if(/^(GMT|UTC)/.test(zone)) zone = "";
      const m = -t.getTimezoneOffset(), sign = m < 0 ? "-" : "+", a = Math.abs(m);
      const off = "UTC" + sign + Math.floor(a / 60) + (a % 60 ? ":" + String(a % 60).padStart(2,"0") : "");
      z.textContent = zone ? zone + ", " + off : off;
    }
  }
  hudTick(); setInterval(hudTick, 1000);

  // ---- header gains glass once scrolled off the hero ----
  const top = $("hudTop");
  function syncStuck(){ if(top) top.classList.toggle("stuck", scrollY > 24); }
  addEventListener("scroll", syncStuck, {passive:true}); syncStuck();

  // ---- full-screen menu ----
  const ov = $("menuOv"), mBtn = $("hudMenuBtn"), mClose = $("menuClose");
  let menuOpen = false;
  function setMenu(on){
    if(!ov || menuOpen === on) return;
    menuOpen = on;
    ov.classList.toggle("open", on);
    ov.setAttribute("aria-hidden", String(!on));
    if("inert" in ov) ov.inert = !on;
    if(mBtn) mBtn.setAttribute("aria-expanded", String(on));
    lockScroll(on);
    // focus the overlay container (not the first big link) so no focus ring
    // flashes on open; Tab then walks Close → links normally
    const target = on ? ov : mBtn;
    if(target) try{ target.focus({preventScroll:true}); }catch(e){}
  }
  if(ov){
    if("inert" in ov) ov.inert = true;
    if(mBtn) mBtn.addEventListener("click", () => setMenu(!menuOpen));
    if(mClose) mClose.addEventListener("click", () => setMenu(false));
    ov.addEventListener("click", e => { if(e.target === ov) setMenu(false); });
    ov.querySelectorAll("[data-format]").forEach(a => a.addEventListener("click", () => {
      try{ sessionStorage.setItem("strv1z.workFilter", a.dataset.format); }catch(e){}
      setMenu(false);
    }));
    const mc = $("menuContact");
    if(mc) mc.addEventListener("click", e => { e.preventDefault(); setMenu(false); smoothTo("#contact"); });
    document.addEventListener("keydown", e => { if(e.key === "Escape" && menuOpen) setMenu(false); });
  }
  const hc = document.querySelector(".hud-contact");
  if(hc) hc.addEventListener("click", e => { e.preventDefault(); smoothTo("#contact"); });

  // first paint: work 01 in the centre
  preview(0);
})();
