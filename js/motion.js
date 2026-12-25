/* Kings Studio motion: opening curtain, rising headings, unveiled photos, hero scroll, ribbon, footer hem, hiding nav.
   Everything here is decoration. The shop works without this file, and it stays still for visitors who ask for less motion. */
(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, on = root.classList.contains("mo");
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ramp = (v, a, b) => clamp((v - a) / (b - a));

/* ribbon lettering (shown with or without motion) */
const words = window.KS_COLLECTIONS.map(c => c.name.toUpperCase()).join("   ✦   ") + "   ✦   ";
const waveT = $("#waveT"), wave = $("#wave"); waveT.textContent = words.repeat(5);

if (!on) return;

/* ---------- opening curtain: drops, then lifts away. Once per visit, any key or tap skips it ---------- */
(() => {
  const box = $("#intro"), img = $("#curtain"); if (!root.classList.contains("intro-on")) return;
  let over = false; const timers = [];
  const end = () => { if (over) return; over = true; timers.forEach(clearTimeout); root.classList.remove("intro-on"); removeEventListener("keydown", end); try { sessionStorage.setItem("ks_intro", "1"); } catch {} };
  const play = () => {
    if (over) return;
    img.animate([{ transform: "translateY(-103%) scale(1.06,1.05)" }, { transform: "translateY(0) scale(1,1.02)", offset: .62 }, { transform: "translateY(0) scale(1.015,.99)", offset: .82 }, { transform: "none" }], { duration: 1150, delay: 300, easing: "cubic-bezier(.2,.8,.25,1)", fill: "both" }).finished.then(() => {
      $(".intro-bg").style.display = "none";
      return img.animate([{ transform: "none" }, { transform: "translateY(-55%) scaleY(1.03)", offset: .5 }, { transform: "translateY(-104%) scaleY(1.06)" }], { duration: 1200, delay: 180, easing: "cubic-bezier(.7,0,.25,1)", fill: "both" }).finished;
    }).then(end, end);
  };
  box.addEventListener("pointerdown", end); addEventListener("keydown", end);
  img.decode().then(play, end); timers.push(setTimeout(end, 6000));   // never trap a visitor behind a slow image
})();

/* ---------- headings: each word rises from behind its own line ---------- */
const see = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("up"); see.unobserve(e.target); } }), { threshold: .15, rootMargin: "0px 0px -8% 0px" });
$$("#view-home h2, .foot h2").forEach(h => {
  let i = 0;
  const split = node => [...node.childNodes].forEach(n => {
    if (n.nodeType === 1) return n.tagName === "BR" ? 0 : split(n);
    if (n.nodeType !== 3 || !n.data.trim()) return;
    n.replaceWith(...n.data.split(/(\s+)/).filter(Boolean).map(w => { if (!w.trim()) return " "; const o = document.createElement("span"), s = document.createElement("span"); o.className = "wd"; s.textContent = w; s.style.setProperty("--n", i++); o.append(s); return o; }));
  });
  split(h); h.classList.add("rise"); see.observe(h);
});
$$(".unveil").forEach(e => see.observe(e));

/* ---------- footer hem drops like cloth ---------- */
const hem = $(".hem");
new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); hem.classList.add("up"); }, { threshold: .2 }).observe($(".foot"));

/* ---------- scroll-linked: hero walk and ribbon ---------- */
const walk = $("#heroWalk"), hero = $("#home"), vid = $(".hero-media"), copy = $(".hero-copy"), side = $(".hero-side"), stats = $(".stats"), tag = $(".hero-tag"), line = $("#heroLine"), wide = matchMedia("(min-width:901px)");
let cur = 0, raf = 0, last = 0;
const paint = p => {
  if (!wide.matches) { [vid, copy, side, stats, tag, line].forEach(e => e.style.cssText = ""); return; }
  const go = ramp(p, 0, .38), near = 1 + .42 * p;
  vid.style.transform = `scale(${near.toFixed(4)})`;
  copy.style.opacity = 1 - go; copy.style.transform = `translateY(calc(-50% - ${go * 70}px))`; copy.style.visibility = go > .98 ? "hidden" : "";
  side.style.opacity = 1 - go; side.style.transform = `translateY(calc(-50% - ${go * 40}px))`; side.style.visibility = go > .98 ? "hidden" : "";
  stats.style.opacity = tag.style.opacity = 1 - go; tag.style.visibility = go > .98 ? "hidden" : "";
  line.style.opacity = ramp(p, .4, .62); line.style.transform = `translateY(${(1 - ramp(p, .4, .95)) * 60}px)`;
};
const target = () => clamp(-walk.getBoundingClientRect().top / Math.max(1, walk.offsetHeight - hero.offsetHeight));
const frame = t => {
  const dt = Math.min(50, t - last); last = t; const to = target(); cur += (to - cur) * (1 - Math.exp(-dt / 90));
  if (Math.abs(to - cur) < .0008) cur = to; paint(cur); raf = cur === to ? 0 : requestAnimationFrame(frame);
};
const ribbon = () => { const r = wave.getBoundingClientRect(); if (r.height && r.bottom > 0 && r.top < innerHeight) waveT.setAttribute("startOffset", (-45 * ramp(innerHeight - r.top, 0, innerHeight + r.height)).toFixed(2) + "%"); };

/* ---------- nav slips away going down, returns going up ---------- */
const nav = $("#nav"); let y0 = scrollY, turn = scrollY;
const bar = () => {
  const y = scrollY, down = y > y0; if (down !== y0 > turn) turn = y0;
  if (y < innerHeight || nav.contains(document.activeElement) && nav.matches(":focus-within:has(:focus-visible)") || $("#links").classList.contains("open")) nav.classList.remove("away");
  else if (down && y - turn > 140) nav.classList.add("away"); else if (!down && turn - y > 24) nav.classList.remove("away");
  y0 = y;
};
nav.addEventListener("focusin", () => nav.classList.remove("away"));
const scroll = () => { ribbon(); bar(); if (!raf && walk.offsetHeight) { last = performance.now(); raf = requestAnimationFrame(frame); } };
addEventListener("scroll", scroll, { passive: true }); addEventListener("resize", scroll); addEventListener("ks:view", () => { nav.classList.remove("away"); y0 = turn = scrollY; cur = target(); paint(cur); scroll(); });
scroll();
})();
