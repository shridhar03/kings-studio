/* Kings Studio storefront. Settings: config.js. Products: data.js. */
(() => {
"use strict";
const C = window.KS_CONFIG, LOOKS = window.KS_LOOKS, REV = window.KS_REVIEWS, GAL = window.KS_GALLERY, COLL = window.KS_COLLECTIONS, PICKS = window.KS_PICKS;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ico = n => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem("ks_" + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("ks_" + k, JSON.stringify(v)); } catch {} }
};
const SLOTS = ["hat", "top", "bottom", "shoes"];
const SNAME = { hat: "Headwear", top: "Top layer", bottom: "Bottoms", shoes: "Footwear" };
const CATS = [["all", "All"], ...COLL.map(c => [c.id, c.name])];
const CNAME = Object.fromEntries(COLL.map(c => [c.id, c.name]));
const KIDS = "kids";
const inCat = (o, c) => c === "all" || o.cat === c || (o.also || []).includes(c);   // a look can sit in several collections

/* ---------- catalogue ---------- */
const PIECES = {};
LOOKS.forEach((l, i) => {
  l.no = String(i + 1).padStart(2, "0");
  l.img = `assets/looks/${l.id}.webp`;
  l.pieces = SLOTS.map(s => {
    const [name, note, price, was] = l[s];
    return PIECES[`${l.id}-${s}`] = { id: `${l.id}-${s}`, slot: s, cat: l.cat, also: l.also, look: l, name, note, price, was, img: `assets/pieces/${l.id}-${s}.webp` };
  });
});
const ALL = Object.values(PIECES);
const KSIZES = ["4-5Y", "6-7Y", "8-9Y", "10-11Y"];
const sizesOf = p => p.slot === "hat" ? ["One size"]
  : p.slot === "shoes" ? (p.cat === KIDS ? ["UK 11", "UK 12", "UK 13", "UK 1"] : ["UK 7", "UK 8", "UK 9", "UK 10"])
  : p.cat === KIDS ? KSIZES : ["S", "M", "L", "XL"];
const sizeAt = (p, i) => { const z = sizesOf(p); return z[Math.min(i, z.length - 1)]; };
const off = p => Math.round(p * C.setDiscount / 100);
const setSaving = ps => ps.reduce((t, p) => t + off(p.price), 0);
const sum = (ps, k = "price") => ps.reduce((t, p) => t + p[k], 0);

/* ---------- sound (off by default) ---------- */
let sfxOn = store.get("sfx", false), ac;
function sfx(kind = "tap") {
  if (!sfxOn) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const notes = { tap: [620], add: [523, 784], spin: [330, 415, 494, 622], done: [523, 659, 784, 1047] }[kind] || [600];
    notes.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .07;
      o.type = "triangle"; o.frequency.value = f;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + .16);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .18);
    });
  } catch {}
}
const sfxBtn = $("#sfx");
const paintSfx = () => sfxBtn.setAttribute("aria-pressed", sfxOn);
sfxBtn.onclick = () => { sfxOn = !sfxOn; store.set("sfx", sfxOn); paintSfx(); sfx("add"); };
paintSfx();

let toastT;
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2600); }

/* ---------- bag ----------
   A line is {id, size, qty, g}. Lines added as one look share the group key g.
   The set discount applies while all four pieces of the group are still in the bag. */
let bag = store.get("bag", []).filter(l => PIECES[l.id] && l.qty > 0);
let promo = store.get("promo", "");
let ship = C.shipping[0].id;
function addLine(id, size, g = "") {
  const f = bag.find(l => l.id === id && l.size === size && l.g === g);
  f ? f.qty = Math.min(20, f.qty + 1) : bag.push({ id, size, qty: 1, g });
}
function addPiece(p, size) { addLine(p.id, size); saveBag(); sfx("add"); toast(`${p.name} added to bag`); }
function addSet(ps, sizes, label) {
  const g = ps.map((p, i) => p.id + ":" + sizes[i]).join("|");
  ps.forEach((p, i) => addLine(p.id, sizes[i], g));
  saveBag(); sfx("add"); openBag(); toast(`${label} added, set price applied`);
}
function totals() {
  const sub = bag.reduce((t, l) => t + PIECES[l.id].price * l.qty, 0);
  let set = 0;
  new Set(bag.map(l => l.g).filter(Boolean)).forEach(g => {
    const ls = bag.filter(l => l.g === g);
    if (new Set(ls.map(l => PIECES[l.id].slot)).size === 4) {
      const n = Math.min(...ls.map(l => l.qty));
      set += n * setSaving(ls.map(l => PIECES[l.id]));
    }
  });
  const pc = Object.hasOwn(C.promos, promo) ? C.promos[promo] : 0;
  const code = Math.round((sub - set) * pc / 100);
  const s = C.shipping.find(x => x.id === ship) || C.shipping[0];
  return { sub, set, code, ship: s.price, total: sub - set - code + s.price, n: bag.reduce((t, l) => t + l.qty, 0) };
}
function saveBag() {
  store.set("bag", bag); store.set("promo", promo);
  const n = totals().n, el = $("#bagN");
  if (el.textContent !== String(n)) { el.textContent = n; el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }
  $("#bagBtn").setAttribute("aria-label", `Bag, ${n} ${n === 1 ? "item" : "items"}`);
  $("#nav").classList.remove("away");
  if ($("#bag").open) paintBag();
  if (!$("#view-checkout").hidden) paintSummary();
}
const linesHTML = () => bag.map((l, i) => {
  const p = PIECES[l.id];
  return `<div class="li"><div class="th"><img src="${p.img}" alt="" loading="lazy"></div><div><b>${p.name}</b><small>${l.size}${l.g ? " · part of a set" : ""}</small></div><div><div class="pr num">${inr(p.price * l.qty)}</div>
  <div class="ctl"><div class="qty"><button data-q="${i},-1" aria-label="One fewer ${p.name}">${ico("minus")}</button><span class="num">${l.qty}</span><button data-q="${i},1" aria-label="One more ${p.name}">${ico("plus")}</button></div><button class="rm" data-rm="${i}" aria-label="Remove ${p.name}">${ico("trash")}</button></div></div></div>`;
}).join("");
function sumsHTML(withShip) {
  const t = totals();
  return `<div class="sums num"><div><span>Subtotal</span><span>${inr(t.sub)}</span></div>
  ${t.set ? `<div class="g"><span>Set saving (${C.setDiscount}%)</span><span>-${inr(t.set)}</span></div>` : ""}
  ${t.code ? `<div class="g"><span>Code ${esc(promo)}</span><span>-${inr(t.code)}</span></div>` : ""}
  ${withShip ? `<div><span>Delivery</span><span>${t.ship ? inr(t.ship) : "Free"}</span></div>` : ""}
  <div class="tot"><span>Total</span><span>${inr(withShip ? t.total : t.total - t.ship)}</span></div></div>`;
}
const promoHTML = () => `<form class="promo" data-promo><label class="vh" for="pc">Promo code</label><input id="pc" placeholder="Promo code" value="${esc(promo)}" autocomplete="off"><button>Apply</button></form>`;
function paintBag() {
  const y = $("#bag .lines")?.scrollTop || 0, n = totals().n;
  $("#bagIn").innerHTML = `<div class="dh"><h2 id="bagT">Your bag${n ? ` (${n})` : ""}</h2><button class="ic" data-close aria-label="Close bag">${ico("x")}</button></div>` + (bag.length
    ? `<p class="prog">Standard delivery is free on this order.</p><div class="lines">${linesHTML()}</div>${promoHTML()}${sumsHTML(false)}<a class="btn-hot" href="#checkout">Go to checkout ${ico("right")}</a>`
    : `<div class="empty"><h2>Nothing here yet</h2><p>Start with a full look and save ${C.setDiscount}%.</p><a class="btn-dark" href="#look">Try the Look</a></div>`);
  const ln = $("#bag .lines"); if (ln) ln.scrollTop = y;
}
function openBag() { paintBag(); if (!$("#bag").open) $("#bag").showModal(); }
$("#bagBtn").onclick = () => { sfx(); openBag(); };
document.addEventListener("click", e => {
  const q = e.target.closest("[data-q]"), r = e.target.closest("[data-rm]");
  if (q) { const [i, d] = q.dataset.q.split(",").map(Number); bag[i].qty = Math.min(20, bag[i].qty + d); if (bag[i].qty < 1) bag.splice(i, 1); sfx(); refocus(`[data-q="${i},${d}"]`, q); }
  if (r) { bag.splice(+r.dataset.rm, 1); sfx(); refocus(`[data-rm="${r.dataset.rm}"]`, r); }
  if (e.target.closest("[data-close]")) e.target.closest("dialog").close();
  if (e.target.matches("dialog.drawer")) e.target.close();                       // backdrop
  if (e.target.closest("dialog a")) e.target.closest("dialog").close();
});
function refocus(sel, from) { const root = from.closest("dialog, .view"); saveBag(); ($(sel, root) || $("[data-close], h1", root))?.focus(); }
document.addEventListener("submit", e => {
  if (!e.target.matches("[data-promo]")) return;
  e.preventDefault();
  const v = e.target.elements[0].value.trim().toUpperCase();
  if (v && !Object.hasOwn(C.promos, v)) { toast("That code is not valid"); return; }
  promo = v; saveBag(); toast(v ? `Code ${v} applied` : "Code removed"); sfx("add");
});

/* ---------- shared bits ---------- */
function replay(el, c) { if (calm) return; el.classList.remove(c); void el.offsetWidth; el.classList.add(c); }
const segHTML = (opts, cur) => opts.map(([v, t]) => `<button data-v="${v}" aria-pressed="${v === cur}">${t}</button>`).join("");
function seg(el, opts, cur, fn) {
  el.innerHTML = segHTML(opts, cur);
  el.onclick = e => { const b = e.target.closest("button"); if (!b) return; $$("button", el).forEach(x => x.setAttribute("aria-pressed", x === b)); sfx(); fn(b.dataset.v); };
}
const sizeHTML = (p, cur, label) => `<div class="sizes" role="group" aria-label="Size for ${p.name}"><span class="mono">${label || "Size"}</span>${sizesOf(p).map(s => `<button data-size="${s}" aria-pressed="${s === cur}">${s}</button>`).join("")}</div>`;

/* ---------- try the look ---------- */
const L = { cat: "all", list: LOOKS, i: 0, pin: "top", auto: !calm, sizes: {} };
const sizeFor = p => L.sizes[p.id] || (L.sizes[p.id] = sizeAt(p, 1));
function buildFigs() {
  $("#figs").innerHTML = L.list.map((l, i) => `<div class="fig" data-i="${i}"><img src="${l.img}" alt="${l.name}: ${l.line}" ${i > 2 ? 'loading="lazy"' : ""} draggable="false">
    ${SLOTS.map(s => { const [x, y] = l.pins?.[s] || [50, { hat: 5, top: 30, bottom: 62, shoes: 96 }[s]]; return `<button class="pin" data-pin="${s}" style="left:${x}%;top:${y}%" aria-label="${l[s][0]}, ${inr(l[s][2])}"><i>${ico("plus")}</i><span><u>${SNAME[s]}</u>${inr(l[s][2])}</span></button>`; }).join("")}
    <button class="hit" aria-label="Show ${l.name}"></button></div>`).join("");
  $("#dots").innerHTML = L.list.map(() => "<i></i>").join("");
  $("#lookCount").textContent = `Styled head to toe, ${L.list.length} sets`;
  paintLook();
}
function paintLook(fresh) {
  const n = L.list.length, l = L.list[L.i];
  $$(".fig").forEach((f, i) => {
    const d = (i - L.i + n) % n;
    f.className = "fig " + (d === 0 ? "p0" : d === 1 ? "pn" : d === n - 1 ? "pm" : "");
    f.inert = !(d <= 1 || d === n - 1);
    $$(".pin", f).forEach(p => { p.classList.toggle("on", p.dataset.pin === L.pin); p.setAttribute("aria-pressed", p.dataset.pin === L.pin); });
  });
  $$("#dots i").forEach((d, i) => d.classList.toggle("on", i === L.i));
  $("#stage").dataset.cat = l.cat;
  $("#stageNo").textContent = `Look ${l.no} · ${CNAME[l.cat]}`;
  $("#stageName").innerHTML = `<b>${l.name}</b><p>${l.line}</p>`;
  paintPanel();
  if (fresh) { replay($("#lookPanel"), "in"); replay($("#stageName"), "in"); }
}
function paintPanel() {
  const l = L.list[L.i], save = setSaving(l.pieces);
  $("#lookPanel").innerHTML = `<div class="panel-h"><h3>Shop this look</h3><span class="mono">4 pieces</span></div>
  ${l.pieces.map(p => `<div class="piece ${p.slot === L.pin ? "on" : ""}" data-slot="${p.slot}"><div class="th"><img src="${p.img}" alt=""></div><div><small>${p.note}</small><b class="n">${p.name}</b><span class="pr num">${inr(p.price)}<s>${inr(p.was)}</s></span></div><button class="add" data-add aria-label="Add ${p.name} to bag">${ico("plus")}Add</button>${p.slot === L.pin ? sizeHTML(p, sizeFor(p)) : ""}</div>`).join("")}
  <div class="total"><div><span class="mono">Full 4-piece set</span><div class="big num">${inr(sum(l.pieces) - save)}<s>${inr(sum(l.pieces))}</s></div></div><span class="chip lg">Save ${inr(save)}</span></div>
  <button class="btn-dark" data-full>${ico("bag")} Add full look to bag</button>`;
}
function setAuto(on) { L.auto = on; $("#autoBtn").innerHTML = on ? ico("pause") + "Auto" : ico("play") + "Resume"; $("#autoBtn").setAttribute("aria-label", on ? "Pause rotation" : "Resume rotation"); }
function goLook(i, user) { const n = L.list.length; L.i = (i + n) % n; L.pin = "top"; if (user) { setAuto(false); sfx(); } paintLook(true); }
function pinTo(s) { L.pin = s; setAuto(false); sfx(); paintLook(); }
$("#autoBtn").onclick = () => { setAuto(!L.auto); sfx(); };
$("#prevLook").onclick = () => goLook(L.i - 1, true);
$("#nextLook").onclick = () => goLook(L.i + 1, true);
$("#figs").onclick = e => {
  if (dragged) return;
  const p = e.target.closest(".pin"), h = e.target.closest(".fig");
  if (p) pinTo(p.dataset.pin); else if (h && !h.classList.contains("p0")) goLook(+h.dataset.i, true);
};
$("#lookPanel").onclick = e => {
  const l = L.list[L.i], row = e.target.closest(".piece"), p = row && l.pieces.find(x => x.slot === row.dataset.slot), z = e.target.closest("[data-size]");
  if (e.target.closest("[data-full]")) { setAuto(false); return addSet(l.pieces, l.pieces.map(sizeFor), l.name); }
  if (!p) return;
  if (z) { L.sizes[p.id] = z.dataset.size; setAuto(false); sfx(); paintPanel(); $(`[data-size="${z.dataset.size}"]`, $("#lookPanel")).focus(); }
  else if (e.target.closest("[data-add]")) { setAuto(false); addPiece(p, sizeFor(p)); }
  else pinTo(p.slot);
};
let dragX = null, dragged = false;
$("#stage").addEventListener("pointerdown", e => { dragX = e.clientX; dragged = false; });
addEventListener("pointerup", e => { if (dragX === null) return; const d = e.clientX - dragX; dragX = null; if (Math.abs(d) > 45) { dragged = true; goLook(L.i + (d < 0 ? 1 : -1), true); setTimeout(() => dragged = false, 50); } });
addEventListener("pointercancel", () => dragX = null);
let stageSeen = false;
new IntersectionObserver(([e]) => stageSeen = e.isIntersecting, { threshold: .35 }).observe($("#stage"));
setInterval(() => { if (L.auto && stageSeen && !document.hidden && !$("dialog[open]") && !$("#look").matches(":focus-within")) goLook(L.i + 1); }, 4500);
function filterLooks(c) { L.cat = c; L.list = c === "all" ? LOOKS : LOOKS.filter(l => inCat(l, c)); L.i = 0; buildFigs(); replay($("#figs"), "in"); replay($("#lookPanel"), "in"); }
seg($("#lookFilter"), CATS, "all", c => { filterLooks(c); });
setAuto(L.auto); buildFigs();
function showLook(id, from) {
  if (from) from.style.viewTransitionName = "look";   // the photo travels from the card to the stage
  const l = LOOKS.find(x => x.id === id); L.cat = "all"; L.list = LOOKS;
  seg($("#lookFilter"), CATS, "all", filterLooks); L.i = LOOKS.indexOf(l); L.pin = "top"; setAuto(false); buildFigs();
  if (location.hash === "#look") route(false); else location.hash = "#look";
}

/* ---------- remix deck ---------- */
const R = { cat: "all", idx: { hat: 0, top: 1, bottom: 3, shoes: 2 }, lock: {}, size: 1, busy: false };
const pool = s => ALL.filter(p => p.slot === s && (R.cat === "all" ? p.cat !== KIDS : inCat(p, R.cat)))   // kids pieces only mix with kids pieces;
const cur = s => { const a = pool(s); return a[R.idx[s] % a.length]; };
function buildRows() {
  $("#rows").innerHTML = SLOTS.map(s => `<div class="rowx" data-s="${s}"></div>`).join("");
  SLOTS.forEach(s => paintRow(s)); paintStack();
}
function paintRow(s, spin) {
  const a = pool(s), n = a.length, i = R.idx[s] % n, p = a[i], el = $(`.rowx[data-s=${s}]`), lk = !!R.lock[s];
  el.className = `rowx${lk ? " lk" : ""}${spin ? " spin" : ""}`;
  el.innerHTML = `<div class="mt"><span class="mono"><b>${SNAME[s]}</b>${i + 1} of ${n}</span><br><button class="lock" data-lock aria-pressed="${lk}">${ico(lk ? "lock" : "unlock")}${lk ? "Locked" : "Lock"}</button></div>
  <button class="ic" data-d="-1" aria-label="Previous ${SNAME[s]}">${ico("left")}</button>
  <div class="reel"><button data-d="-1" tabindex="-1" aria-hidden="true"><img src="${a[(i - 1 + n) % n].img}" alt=""></button><div class="midw"><button class="mid" tabindex="-1" aria-hidden="true"><img src="${p.img}" alt=""></button></div><button data-d="1" tabindex="-1" aria-hidden="true"><img src="${a[(i + 1) % n].img}" alt=""></button></div>
  <button class="ic" data-d="1" aria-label="Next ${SNAME[s]}">${ico("right")}</button>
  <div class="nm"><b>${p.name}</b><small>${p.note}</small><span class="num"><b>${inr(p.price)}</b></span></div>`;
}
function paintStack(spin) {
  const ps = SLOTS.map(cur), save = setSaving(ps), z = R.cat === KIDS ? KSIZES : ["S", "M", "L", "XL"];
  const y = { hat: 11, top: 33, bottom: 67, shoes: 91 };
  $("#stack").innerHTML = `<div class="stack-h"><span class="mono">Your stack ${ps.map(p => p.look.no).join(" · ")}</span><span class="chip">Save ${inr(save)}</span></div>
  <div class="board${spin ? " spin" : ""}">${ps.map(p => `<div class="it ${p.slot}"><img src="${p.img}" alt="${p.name}"></div><div class="tg num" style="top:${y[p.slot]}%">${SNAME[p.slot]}<b>${inr(p.price)}</b></div>`).join("")}</div>
  <div class="stack-s"><span class="mono">Fit size</span><div class="sizes" role="group" aria-label="Fit size">${z.map((s, i) => `<button data-z="${i}" aria-pressed="${i === R.size}">${s}</button>`).join("")}</div></div>
  <div class="stack-f"><div><span class="mono">4-piece remix, ${C.setDiscount}% off</span><div class="big num">${inr(sum(ps) - save)}<s>${inr(sum(ps))}</s></div></div><button class="btn-hot" data-addfit>${ico("bag")} Add remix fit</button></div>`;
}
const step = (s, d) => { const n = pool(s).length; R.idx[s] = (R.idx[s] % n + d + n) % n; };
$("#rows").onclick = e => {
  const row = e.target.closest(".rowx"); if (!row) return; const s = row.dataset.s;
  const lk = e.target.closest("[data-lock]"), d = e.target.closest("[data-d]");
  if (lk) { R.lock[s] = !R.lock[s]; sfx(); paintRow(s); $("[data-lock]", $(`.rowx[data-s=${s}]`)).focus(); }
  if (d) { if (R.lock[s]) return toast(`${SNAME[s]} is locked`); step(s, +d.dataset.d); sfx(); paintRow(s, true); paintStack(); if (d.matches(".ic")) $(`.ic[data-d="${d.dataset.d}"]`, $(`.rowx[data-s=${s}]`)).focus({ preventScroll: true }); }
};
$("#stack").onclick = e => {
  const z = e.target.closest("[data-z]");
  if (z) { R.size = +z.dataset.z; sfx(); paintStack(); $(`[data-z="${R.size}"]`).focus({ preventScroll: true }); }
  if (e.target.closest("[data-addfit]")) { const ps = SLOTS.map(cur); addSet(ps, ps.map(p => sizeAt(p, R.size)), "Remix fit"); }
};
$("#shuffle").onclick = () => {
  if (R.busy) return; const free = SLOTS.filter(s => !R.lock[s]);
  if (!free.length) return toast("Unlock a layer to shuffle");
  R.busy = true; sfx("spin"); $("#shuffle span").textContent = "Remixing...";
  const target = Object.fromEntries(free.map(s => { const n = pool(s).length; return [s, (R.idx[s] % n + 1 + Math.floor(Math.random() * (n - 1))) % n]; }));
  const max = calm ? 1 : 6; let k = 0;
  (function tick() { k++; free.forEach(s => { if (k === max) R.idx[s] = target[s]; else step(s, 1); paintRow(s, true); }); paintStack(true); if (k < max) setTimeout(tick, 70 + k * 22); else { R.busy = false; $("#shuffle span").textContent = "Shuffle fit"; } })();
};
seg($("#remixFilter"), CATS, "all", c => { R.cat = c; R.lock = {}; buildRows(); });
$("#remixCount").textContent = `Mix and match, ${ALL.length} pieces`;
buildRows();

/* ---------- collections ---------- */
$("#collList").innerHTML = COLL.map((c, i) => `<li><a href="#shop/${c.id}"><span class="arch-pic unveil" style="--d:${[0, .14, .05, .22, .1, .18][i]}s"><span><img src="assets/collections/${c.id}.webp" alt="${esc(c.alt)}" loading="lazy"></span></span><b>${c.name}</b><small>${c.line}</small></a></li>`).join("");

/* ---------- fan: an endless arc of cards. Drag it, step it, or let it drift ---------- */
(() => {
  const box = $("#fan"), track = $("#fanTrack"), n = PICKS.length, wrap = v => ((v + n / 2) % n + n) % n - n / 2;
  track.innerHTML = PICKS.map(([id, word, bg]) => { const l = LOOKS.find(x => x.id === id); return `<article class="fc" style="background:${bg}"><button class="fc-go" data-see="${id}" aria-label="See ${l.name}"><strong aria-hidden="true" style="--fs:${Math.min(44, 158 / word.length)}cqw">${word}</strong><img src="${l.img}" alt="" draggable="false" loading="lazy"><span><b>${l.name}</b>${inr(sum(l.pieces) - setSaving(l.pieces))} the set</span></button><button class="fc-add" data-fan="${id}" aria-label="Add the ${l.name} set to bag">${ico("plus")}</button></article>`; }).join("");
  const cards = $$(".fc", track); let pos = 0, to = null, vel = 0, w = 0, hold = false, drag = null, moved = false, seen = false, last = 0;
  const draw = () => cards.forEach((c, i) => { const o = wrap(i - pos), a = Math.abs(o); c.style.transform = `translate3d(${o * w * 1.07 - w / 2}px,${o * o * w * .045}px,0) rotate(${o * 4.2}deg)`; c.style.zIndex = 100 - Math.round(a * 10); c.style.visibility = a > 3.7 ? "hidden" : "visible"; });
  const size = () => { w = Math.max(190, Math.min(285, innerWidth * .185)); track.style.setProperty("--w", w + "px"); draw(); };
  const loop = t => { if (!seen) return; const dt = Math.min(50, t - last) / 1000; last = t;
    if (!drag) {
      if (to !== null) { vel += ((to - pos) * 130 - vel * 22) * dt; pos += vel * dt; if (Math.abs(to - pos) < .002 && Math.abs(vel) < .01) { pos = to; to = null; vel = 0; } }
      else { pos += vel * dt; vel *= Math.pow(.02, dt); if (!hold && !calm && !$("dialog[open]")) pos += .16 * dt; }
      draw();
    }
    requestAnimationFrame(loop); };
  const step = d => { to = Math.round(to ?? pos) + d; if (calm) { pos = to; to = null; draw(); } };
  new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) { last = performance.now(); requestAnimationFrame(loop); } }).observe(box);
  box.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hold = true; }); box.addEventListener("pointerleave", () => hold = false);
  box.addEventListener("focusin", e => { hold = true; const c = e.target.closest(".fc"), i = cards.indexOf(c); if (c && !drag && Math.abs(wrap(i - pos)) > 1.6) to = pos + wrap(i - pos); }); box.addEventListener("focusout", () => hold = false);
  track.addEventListener("pointerdown", e => { if (e.button) return; drag = { x: e.clientX, p: pos, lx: e.clientX, lt: e.timeStamp }; moved = false; to = null; vel = 0; });
  addEventListener("pointermove", e => { if (!drag) return; const d = e.clientX - drag.x; if (Math.abs(d) > 6) moved = true; if (!moved) return; const step = w * 1.07; vel = Math.max(-7, Math.min(7, -(e.clientX - drag.lx) / step / Math.max(.008, (e.timeStamp - drag.lt) / 1000))); drag.lx = e.clientX; drag.lt = e.timeStamp; pos = drag.p - d / step; draw(); });
  ["pointerup", "pointercancel"].forEach(x => addEventListener(x, () => { drag = null; setTimeout(() => moved = false, 0); }));
  track.addEventListener("click", e => { if (moved) return; const s = e.target.closest("[data-see]"), a = e.target.closest("[data-fan]"); if (s) showLook(s.dataset.see); if (a) { const l = LOOKS.find(x => x.id === a.dataset.fan); addSet(l.pieces, l.pieces.map(sizeFor), l.name); } });
  $("#fanPrev").onclick = () => { step(-1); sfx(); }; $("#fanNext").onclick = () => { step(1); sfx(); };
  addEventListener("resize", size); addEventListener("ks:view", size); size();
})();

/* ---------- the rail: garments hang like pendulums, scrolling pushes them and they settle ---------- */
(() => {
  const rail = $("#rail"), box = $("#railBox"), focus = $("#railFocus"), hang = ALL.filter(p => p.slot === "top" || p.slot === "bottom");
  let list = hang, sel = -1, from = null, size = "";
  const hook = p => p.slot === "top" ? `<svg class="hg" viewBox="0 0 120 46" aria-hidden="true"><path d="M60 24v-7c0-4 7-4.500 7-10a7 7 0 0 0-14 0"/><path d="M60 24 12 44M60 24l48 20"/></svg>` : `<svg class="hg" viewBox="0 0 120 46" aria-hidden="true"><path d="M60 28V17c0-4 7-4.500 7-10a7 7 0 0 0-14 0"/><path d="M22 30h76M34 30v14M86 30v14"/></svg>`;
  const draw = c => {
    list = hang.filter(p => inCat(p, c)); close();
    rail.innerHTML = `<ul>${list.map((p, i) => `<li style="--w:${(.7 + i * 37 % 10 * .06).toFixed(2)};--i:${Math.min(i, 14)};--r:${i % 2 ? 7 : -7}deg"><button data-h="${i}" class="${p.slot}" aria-label="${p.name}, ${inr(p.price)}">${hook(p)}<img src="${p.img}" alt="" loading="lazy" draggable="false"><span>${p.name}</span></button></li>`).join("")}</ul>`;
    rail.scrollLeft = 0;
  };
  let a = 0, v = 0, raf = 0, t0 = 0, last = 0;
  const tick = t => { const dt = Math.min(.032, (t - t0) / 1000 || .016); t0 = t; v += (-46 * a - 2.6 * v) * dt; a += v * dt; rail.style.setProperty("--sway", Math.max(-11, Math.min(11, a)).toFixed(2) + "deg"); raf = Math.abs(a) > .04 || Math.abs(v) > .3 ? requestAnimationFrame(tick) : 0; };
  rail.addEventListener("scroll", () => { if (calm) return; v += Math.max(-26, Math.min(26, (rail.scrollLeft - last) * .55)); last = rail.scrollLeft; if (!raf) { t0 = performance.now(); raf = requestAnimationFrame(tick); } }, { passive: true });
  function open(i, keep) {
    sel = (i + list.length) % list.length; const p = list[sel], z = sizesOf(p); if (!keep) size = z[1] || z[0];
    focus.hidden = false; box.classList.add("focus"); rail.inert = true;
    focus.innerHTML = `<button class="ic rp" data-r="-1" aria-label="Previous piece">${ico("left")}</button><div class="ri ${p.slot}">${hook(p)}<img src="${p.img}" alt="${p.name}"></div><button class="ic rn" data-r="1" aria-label="Next piece">${ico("right")}</button><button class="ic rx" data-r="0" aria-label="Back to the rail">${ico("x")}</button>
    <div class="rinfo"><div><b>${p.name}</b><p>${p.note}</p></div><span class="num pr">${inr(p.price)}<s>${inr(p.was)}</s></span>${sizeHTML(p, size)}<button class="btn-dark" data-radd>${ico("bag")} Add to bag</button></div>`;
  }
  function close() { if (sel < 0) return; const i = sel; sel = -1; focus.hidden = true; focus.innerHTML = ""; box.classList.remove("focus"); rail.inert = false; if (from !== null) $(`[data-h="${i}"]`, rail)?.focus({ preventScroll: true }); from = null; }
  rail.onclick = e => { const b = e.target.closest("[data-h]"); if (b) { from = 1; sfx(); open(+b.dataset.h); $(".rx", focus).focus({ preventScroll: true }); } };
  focus.onclick = e => {
    const r = e.target.closest("[data-r]"), z = e.target.closest("[data-size]");
    if (r) { const d = +r.dataset.r; sfx(); if (!d) return close(); open(sel + d); $(`[data-r="${d}"]`, focus).focus({ preventScroll: true }); }
    else if (z) { size = z.dataset.size; $$("[data-size]", focus).forEach(x => x.setAttribute("aria-pressed", x === z)); sfx(); }
    else if (e.target.closest("[data-radd]")) addPiece(list[sel], size);
    else if (e.target === focus) close();
  };
  focus.addEventListener("keydown", e => { if (e.key === "Escape") close(); if (e.key === "ArrowRight") open(sel + 1); if (e.key === "ArrowLeft") open(sel - 1); if (/^Arrow/.test(e.key)) $(".rx", focus).focus({ preventScroll: true }); });
  $("#railL").onclick = () => rail.scrollBy({ left: -480, behavior: calm ? "auto" : "smooth" }); $("#railR").onclick = () => rail.scrollBy({ left: 480, behavior: calm ? "auto" : "smooth" });
  seg($("#railFilter"), CATS, "all", draw); draw("all");
})();

/* ---------- reviews ---------- */
const rv = r => `<article class="rv"><q>${esc(r[0])}</q><footer><i>${ico("crown")}</i><div><b>${esc(r[1])}</b>${esc(r[2])}</div></footer></article>`;
const half = Math.ceil(REV.length / 2);
[["#marq1", REV.slice(0, half)], ["#marq2", REV.slice(half)]].forEach(([s, a]) => { const h = a.map(rv).join(""); $(s).innerHTML = h + h + `<div aria-hidden="true" style="display:contents">${h + h}</div>`; });

/* ---------- curved gallery ---------- */
(() => {
  const ring = $("#ring"), wrap = $("#ringWrap"), N = 24, stepA = 360 / N; let a = 0, v = 0, seen = false, down = null, last = 0;
  ring.innerHTML = Array.from({ length: N }, (_, i) => { const g = GAL[i % GAL.length]; return `<img src="assets/gallery/${g[0]}" alt="${i < GAL.length ? g[1] : ""}" loading="lazy" draggable="false">`; }).join("");
  let rad = 0;
  const lay = () => { const w = ring.offsetWidth; if (!w) return; rad = (w + 9) / 2 / Math.tan(Math.PI / N); $$("img", ring).forEach((im, i) => im.style.transform = `rotateY(${i * stepA}deg) translateZ(${rad}px)`); draw(); };
  const draw = () => ring.style.transform = `translateZ(${-rad}px) rotateY(${a}deg)`;
  const loop = t => { if (!seen) return; const dt = Math.min(50, t - last); last = t; if (down === null) { a += (calm ? 0 : -.0045 * dt) + v; v *= .94; draw(); } requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) { lay(); last = performance.now(); requestAnimationFrame(loop); } }).observe(wrap);
  wrap.addEventListener("pointerdown", e => { down = e.clientX; wrap.setPointerCapture(e.pointerId); });
  wrap.addEventListener("pointermove", e => { if (down === null) return; const d = (e.clientX - down) * .055; a += d; v = d; down = e.clientX; draw(); });
  ["pointerup", "pointercancel"].forEach(x => wrap.addEventListener(x, () => down = null));
  addEventListener("resize", lay); lay();
})();

/* ---------- countdown, clock, form ---------- */
const until = new Date(C.nextDrop.date).getTime();
$("#dropDate").textContent = new Date(until).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
$$("[data-next]").forEach(e => e.textContent = C.nextDrop.label);
function tickClock() {
  $("#clock").textContent = new Date().toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }).toUpperCase() + " IST";
  const s = Math.floor((until - Date.now()) / 1000), c = $("#count");
  if (s <= 0) { if (!c.classList.contains("live")) { c.className = "count live"; c.innerHTML = `<div><b>${esc(C.nextDrop.label)} is live</b></div>`; } return; }
  c.innerHTML = [[Math.floor(s / 86400), "days"], [Math.floor(s / 3600) % 24, "hrs"], [Math.floor(s / 60) % 60, "min"], [s % 60, "sec"]].map(([n, t]) => `<div><b>${String(n).padStart(2, "0")}</b>${t}</div>`).join("");
}
tickClock(); setInterval(tickClock, 1000);
async function send(kind, data) {
  if (!C.formEndpoint) return false;
  const r = await fetch(C.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ kind, ...data }) });
  if (!r.ok) throw new Error("send failed"); return true;
}
const mailOK = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
$("#vip").onsubmit = async e => {
  e.preventDefault(); const i = $("#vipMail"), m = $("#vipMsg"), v = i.value.trim();
  if (!mailOK(v)) { m.className = "msg bad"; m.textContent = "Enter an email address like name@example.com."; i.focus(); return; }
  try {
    const sent = await send("early-access", { email: v });
    if (!sent) store.set("vip", [...new Set([...store.get("vip", []), v])]);
    m.className = "msg"; m.textContent = sent ? `You are on the list for ${C.nextDrop.label}.` : "Preview only: saved on this device, not sent to the studio yet."; i.value = ""; sfx("done");
  } catch { m.className = "msg bad"; m.textContent = "That did not go through. Check your connection and try again."; }
};

/* ---------- config text ---------- */
$$("[data-cfg]").forEach(e => e.textContent = C[e.dataset.cfg] || "");
if (!C.demo) $$("[data-demo]").forEach(e => e.remove());
$("#yr").textContent = new Date().getFullYear();
$("#stats").innerHTML = [[LOOKS.length, "Styled looks"], [ALL.length, "Pieces to mix"], [C.setDiscount + "%", "Off every full set"]].map(([n, t]) => `<div><dt>${t}</dt><dd>${n}</dd></div>`).join("");
$("#heroSw").innerHTML = LOOKS.slice(0, 4).map(l => `<img src="${l.img}" alt="">`).join("");
const soc = [["instagram", "insta", "Instagram"], ["youtube", "yt", "YouTube"]].map(([k, i, t]) => /^https:\/\//.test(C[k]) ? `<a href="${esc(C[k])}" target="_blank" rel="noopener" aria-label="${t}">${ico(i)}</a>` : "").join("");
$("#heroSocial").innerHTML = $("#footSocial").innerHTML = soc; if (!soc) $(".follow").hidden = true;
$("#copyMail").onclick = async () => { try { await navigator.clipboard.writeText(C.email); toast("Email copied"); } catch { toast(C.email); } sfx(); };

/* ---------- lookbook ---------- */
(() => {
  const d = $("#book"), box = $("#bookIn"); let i = 0, t;
  const show = n => {
    clearTimeout(t); i = (n + LOOKS.length) % LOOKS.length; const l = LOOKS[i];
    box.innerHTML = `<div class="bars" aria-hidden="true">${LOOKS.map((_, k) => `<i class="${k < i ? "dn" : k === i ? "go" : ""}"></i>`).join("")}</div><button class="ic cl" data-close aria-label="Close lookbook">${ico("x")}</button>
    <div class="slide"><div class="lft"><img src="${l.img}" alt="${l.name}"></div><div class="rgt"><p class="mono">Look ${l.no} · ${CNAME[l.cat]} · ${l.fabric}</p><h2>${l.name}</h2><p>${l.line}</p><div class="cta"><button class="btn-hot" data-see="${l.id}">Shop this look <span class="orb">${ico("ne")}</span></button></div></div></div>
    <div class="ar"><button class="ic" data-b="-1" aria-label="Previous">${ico("left")}</button><button class="ic" data-b="1" aria-label="Next">${ico("right")}</button></div>`;
    if (!calm) t = setTimeout(() => show(i + 1), 4500);
  };
  $("#lookbookBtn").onclick = () => { sfx(); d.showModal(); show(0); };
  d.addEventListener("close", () => { clearTimeout(t); box.innerHTML = ""; });
  d.addEventListener("click", e => { const b = e.target.closest("[data-b]"), s = e.target.closest("[data-see]"); if (b) { show(i + +b.dataset.b); $(`[data-b="${b.dataset.b}"]`, d).focus(); sfx(); } if (s) { d.close(); showLook(s.dataset.see); } });
  d.addEventListener("keydown", e => { if (e.key === "ArrowRight") show(i + 1); if (e.key === "ArrowLeft") show(i - 1); });
})();

/* ---------- shop / search ---------- */
const S = { q: "", tab: "looks", cat: "all", slot: "all", sort: "new", size: {} };
function buildShop(cat) {
  S.cat = CNAME[cat] ? cat : "all"; if (cat) { S.q = ""; S.tab = "looks"; }
  $("#view-shop").innerHTML = `<div class="band"><div class="wrap"><h1 tabindex="-1">Find your next <em>silhouette.</em></h1>
    <div class="sbox">${ico("search")}<label class="vh" for="q">Search looks, pieces and fabrics</label><input id="q" type="search" placeholder="Search baggy, bandhgala, beach..." autocomplete="off"></div>
    <div class="try"><span>Try</span>${["Baggy", "Bandhgala", "Linen", "Beach", "Ajrakh", "Kids"].map(x => `<button data-try="${x}">${x}</button>`).join("")}</div></div></div>
    <div class="wrap"><div class="bar"><div class="seg" id="sTab" role="group" aria-label="Show"></div><div class="seg" id="sCat" role="group" aria-label="For"></div><div class="seg" id="sSlot" role="group" aria-label="Type"></div>
    <label class="vh" for="sSort">Sort</label><select id="sSort"><option value="new">Featured</option><option value="lo">Price: low to high</option><option value="hi">Price: high to low</option></select></div><div id="sRes"></div></div>`;
  seg($("#sTab"), [["looks", "Looks"], ["pieces", "Pieces"]], S.tab, v => { S.tab = v; paintShop(); });
  seg($("#sCat"), CATS, S.cat, v => { S.cat = v; paintShop(); });
  seg($("#sSlot"), [["all", "All types"], ["hat", "Hats"], ["top", "Tops"], ["bottom", "Bottoms"], ["shoes", "Shoes"]], S.slot, v => { S.slot = v; paintShop(); });
  $("#q").value = S.q; $("#q").oninput = e => { S.q = e.target.value; paintShop(); };
  $("#sSort").value = S.sort; $("#sSort").onchange = e => { S.sort = e.target.value; paintShop(); };
  $$("[data-try]").forEach(b => b.onclick = () => { S.q = $("#q").value = b.dataset.try; sfx(); paintShop(); });
  paintShop();
}
const catNames = o => [o.cat, ...(o.also || [])].map(c => CNAME[c]).join(" ");
const words = o => (o.pieces ? [o.name, o.line, o.fabric, catNames(o), ...o.pieces.flatMap(p => [p.name, p.note])] : [o.name, o.note, catNames(o), SNAME[o.slot], o.look.name, o.look.fabric]).join(" ").toLowerCase();
function paintShop() {
  const looks = S.tab === "looks", qs = S.q.toLowerCase().trim().split(/\s+/).filter(Boolean);
  $("#sSlot").hidden = looks;
  const pr = o => looks ? sum(o.pieces) - setSaving(o.pieces) : o.price;
  const a = (looks ? LOOKS : ALL).filter(o => inCat(o, S.cat) && (looks || S.slot === "all" || o.slot === S.slot) && qs.every(w => words(o).includes(w)));
  if (S.sort !== "new") a.sort((x, y) => (pr(x) - pr(y)) * (S.sort === "lo" ? 1 : -1));
  $("#sRes").innerHTML = `<div class="res"><h2 aria-live="polite">${looks ? "Styled looks" : "Single pieces"} (${a.length})</h2>${looks ? `<span class="mono">Sets save ${C.setDiscount}%</span>` : ""}</div>` + (!a.length
    ? `<div class="empty"><h2>No match for "${esc(S.q)}"</h2><p>Try a fabric, a garment or a colour, or clear the filters.</p><button class="btn-dark" data-clear>Clear search</button></div>`
    : looks ? `<div class="cards">${a.map((l, i) => `<article class="lc" style="--i:${Math.min(i, 9)}"><button class="pic" data-see="${l.id}" aria-label="See ${l.name}"><span class="mono">Look ${l.no} · ${CNAME[l.cat]}</span><span class="chip">Save ${inr(setSaving(l.pieces))}</span><img src="${l.img}" alt="" loading="lazy"><span class="minis">${l.pieces.map(p => `<img src="${p.img}" alt="" loading="lazy">`).join("")}</span></button><div class="t"><b>${l.name}</b><span class="num">${inr(pr(l))}</span></div><p>${l.line}</p><div class="act"><button class="btn-dark" data-set="${l.id}">${ico("bag")} Add full look</button><button class="btn-text" data-see="${l.id}">Inspect ${ico("ne")}</button></div></article>`).join("")}</div>`
    : `<div class="cards pc">${a.map((p, i) => { const z = S.size[p.id] || sizeAt(p, 1); return `<article class="lc" style="--i:${Math.min(i, 9)}" data-p="${p.id}"><div class="pic"><img src="${p.img}" alt="${p.name}" loading="lazy"></div><div class="t"><b>${p.name}</b><span class="num">${inr(p.price)}</span></div><p>${p.note} · ${CNAME[p.cat]}</p>${sizeHTML(p, z, " ")}<div class="act"><button class="btn-dark" data-one>${ico("plus")} Add</button></div></article>`; }).join("")}</div>`);
}
$("#view-shop").addEventListener("click", e => {
  const see = e.target.closest("[data-see]"), set = e.target.closest("[data-set]"), card = e.target.closest("[data-p]"), z = e.target.closest("[data-size]");
  if (see) return showLook(see.dataset.see, $(".pic > img", see.closest(".lc")));
  if (set) { const l = LOOKS.find(x => x.id === set.dataset.set); return addSet(l.pieces, l.pieces.map(sizeFor), l.name); }
  if (e.target.closest("[data-clear]")) { Object.assign(S, { q: "", cat: "all", slot: "all" }); buildShop(); $("#q").focus(); return; }
  if (!card) return; const p = PIECES[card.dataset.p];
  if (z) { S.size[p.id] = z.dataset.size; $$("[data-size]", card).forEach(b => b.setAttribute("aria-pressed", b === z)); sfx(); }
  if (e.target.closest("[data-one]")) addPiece(p, S.size[p.id] || sizeAt(p, 1));
});

/* ---------- checkout ---------- */
const STATES = "Andaman and Nicobar Islands,Andhra Pradesh,Arunachal Pradesh,Assam,Bihar,Chandigarh,Chhattisgarh,Dadra and Nagar Haveli and Daman and Diu,Delhi,Goa,Gujarat,Haryana,Himachal Pradesh,Jammu and Kashmir,Jharkhand,Karnataka,Kerala,Ladakh,Lakshadweep,Madhya Pradesh,Maharashtra,Manipur,Meghalaya,Mizoram,Nagaland,Odisha,Puducherry,Punjab,Rajasthan,Sikkim,Tamil Nadu,Telangana,Tripura,Uttar Pradesh,Uttarakhand,West Bengal".split(",");
const RULES = {
  name: [v => v.length > 1, "Enter your full name."],
  email: [mailOK, "Enter an email address like name@example.com."],
  phone: [v => /^[6-9]\d{9}$/.test(v.replace(/^(\+?91|0)(?=[\s-]*\d[\s\d-]{9,}$)/, "").replace(/[\s-]/g, "")), "Enter a 10-digit Indian mobile number."],
  address: [v => v.length > 5, "Enter your house number, street and area."],
  city: [v => v.length > 1, "Enter your city."],
  state: [v => !!v, "Choose your state."],
  pin: [v => /^[1-9]\d{5}$/.test(v.replace(/\s/g, "")), "Enter a 6-digit PIN code."],
  upi: [v => /^[\w.-]{2,}@[a-zA-Z][\w.-]+$/.test(v), "Enter a UPI ID like name@bank."]
};
const fld = (id, label, cls, attrs) => `<div class="f ${cls}"><label for="c-${id}">${label}</label><input id="c-${id}" name="${id}" ${attrs} aria-describedby="e-${id}"><p class="er" id="e-${id}"></p></div>`;
function buildCheckout() {
  if (!bag.length) { $("#view-checkout").innerHTML = `<div class="band"><div class="wrap"><h1 tabindex="-1">Your bag is <em>empty.</em></h1></div></div><div class="empty"><p>Add a look or a few pieces, then come back here.</p><a class="btn-dark" href="#shop">Browse the collection</a></div>`; return; }
  $("#view-checkout").innerHTML = `<div class="band"><div class="wrap"><a class="back" href="#shop">${ico("left")} Continue shopping</a><h1 tabindex="-1">Studio <em>checkout.</em></h1><p class="sub">Delivery address, speed and payment, all on one page.</p></div></div>
  <form class="wrap co" id="coForm" novalidate><div>
    <fieldset><legend>Contact and delivery</legend>${C.demo ? `<button type="button" class="chip lg" id="fill" style="margin-bottom:18px;min-height:40px">Fill with demo details</button>` : ""}<div class="fg">
      ${fld("name", "Full name", "", 'autocomplete="name"')}${fld("email", "Email", "h", 'type="email" autocomplete="email"')}${fld("phone", "Mobile number", "h", 'type="tel" autocomplete="tel" inputmode="tel"')}
      ${fld("address", "Address", "", 'autocomplete="street-address"')}${fld("city", "City", "t", 'autocomplete="address-level2"')}
      <div class="f t"><label for="c-state">State</label><select id="c-state" name="state" autocomplete="address-level1" aria-describedby="e-state"><option value="">Choose</option>${STATES.map(s => `<option>${s}</option>`).join("")}</select><p class="er" id="e-state"></p></div>
      ${fld("pin", "PIN code", "t", 'autocomplete="postal-code" inputmode="numeric" maxlength="7"')}</div></fieldset>
    <fieldset><legend>Delivery speed</legend><div class="opts">${C.shipping.map(s => `<label class="opt"><input type="radio" name="ship" value="${s.id}" ${s.id === ship ? "checked" : ""}>${ico("truck")}<b><span>${s.name}</span><span>${s.price ? inr(s.price) : "Free"}</span></b><small>${s.note}</small></label>`).join("")}</div></fieldset>
    <fieldset><legend>Payment</legend><div class="opts">${[["upi", "phone", "UPI", "GPay, PhonePe, Paytm"], ["card", "card", "Card", "Credit or debit"], ["cod", "cash", "Cash on delivery", "Pay at your door"]].map(([v, i, t, n], k) => `<label class="opt"><input type="radio" name="pay" value="${v}" ${k ? "" : "checked"}>${ico(i)}<b>${t}</b><small>${n}</small></label>`).join("")}</div>
      <div id="payX" style="margin-top:16px"></div></fieldset></div>
    <aside class="co-sum" id="coSum"></aside></form>`;
  const f = $("#coForm");
  const payX = () => { const v = f.elements.pay.value; $("#payX").innerHTML = v === "upi" ? `<div class="fg">${fld("upi", "UPI ID", "", 'placeholder="name@bank" autocomplete="off"')}</div>` : v === "card" ? `<p>Card details are entered on the payment gateway's secure page, never on this site.</p>` : `<p>Keep the exact amount ready. The courier will call before arriving.</p>`; };
  payX(); paintSummary();
  f.addEventListener("change", e => { if (e.target.name === "pay") { payX(); sfx(); } if (e.target.name === "ship") { ship = e.target.value; sfx(); paintSummary(); } });
  f.addEventListener("focusout", e => { if (RULES[e.target.name] && e.target.value) check(e.target); });
  $("#fill")?.addEventListener("click", () => { Object.entries({ name: "Demo Shopper", email: "demo@example.com", phone: "9876543210", address: "12 Sample Street, Demo Nagar", city: "Mumbai", state: "Maharashtra", pin: "400001", upi: "demo@upi" }).forEach(([k, v]) => { const i = f.elements[k]; if (i) { i.value = v; check(i); } }); sfx("add"); });
  f.onsubmit = placeOrder;
}
function check(i) { const [ok, msg] = RULES[i.name], good = ok(i.value.trim()); i.closest(".f").classList.toggle("bad", !good); i.setAttribute("aria-invalid", !good); $("#e-" + i.name).textContent = good ? "" : msg; return good; }
function paintSummary() {
  if (!bag.length) return buildCheckout();
  const el = $("#coSum"); if (!el) return; const y = $(".lines", el)?.scrollTop || 0, t = totals();
  // promo is not a nested <form> here, because the summary already sits inside the checkout form
  el.innerHTML = `<h2>Your bag (${t.n})</h2><div class="lines">${linesHTML().replace(/<button /g, '<button type="button" ')}</div><div class="promo"><label class="vh" for="pc2">Promo code</label><input id="pc2" placeholder="Promo code" value="${esc(promo)}" autocomplete="off"><button type="button" id="pcGo">Apply</button></div>${sumsHTML(true)}<button class="btn-hot">Place order · ${inr(t.total)}</button><p class="note">${C.demo ? "Preview store: no payment is taken and nothing ships." : "Your details are only used to deliver this order."}</p>`;
  $(".lines", el).scrollTop = y;
  const go = () => { const v = $("#pc2").value.trim().toUpperCase(); if (v && !Object.hasOwn(C.promos, v)) return toast("That code is not valid"); promo = v; saveBag(); toast(v ? `Code ${v} applied` : "Code removed"); };
  $("#pcGo").onclick = go; $("#pc2").onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); go(); } };
}
async function placeOrder(e) {
  e.preventDefault(); const f = e.target, bad = $$("input,select", f).filter(i => RULES[i.name] && !check(i));
  if (bad.length) { bad[0].focus(); toast(bad.length === 1 ? "One field needs a fix" : `${bad.length} fields need a fix`); return; }
  const v = n => f.elements[n]?.value.trim() || "", t = totals(), btn = $("#coSum .btn-hot");
  const o = { id: "KS-" + Date.now().toString(36).slice(-6).toUpperCase(), at: Date.now(), to: { name: v("name"), email: v("email"), phone: v("phone"), address: v("address"), city: v("city"), state: v("state"), pin: v("pin") }, pay: v("pay"), upi: v("upi"), ship: C.shipping.find(s => s.id === ship).name, t,
    lines: bag.map(l => ({ id: l.id, name: PIECES[l.id].name, size: l.size, qty: l.qty, amount: PIECES[l.id].price * l.qty })) };
  btn.disabled = true; btn.textContent = "Placing order...";
  try { o.sent = await send("order", o); } catch { btn.disabled = false; paintSummary(); toast("Your order did not go through. Try again."); return; }
  store.set("orders", [o, ...store.get("orders", [])].slice(0, 20)); bag = []; promo = ""; saveBag(); sfx("done"); location.hash = "#order/" + o.id;
}

/* ---------- order + help ---------- */
const PAY = { upi: "UPI", card: "Card", cod: "Cash on delivery" };
function buildOrder(id) {
  const o = store.get("orders", []).find(x => x.id === id), el = $("#view-order");
  if (!o) { el.innerHTML = `<div class="band"><div class="wrap"><h1 tabindex="-1">Order not <em>found.</em></h1></div></div><div class="empty"><p>We could not find ${esc(id)} on this device.</p><a class="btn-dark" href="#help/track">Track another order</a></div>`; return; }
  const text = `New order ${o.id}\n${o.lines.map(l => `${l.qty} x ${l.name} (${l.size})`).join("\n")}\nTotal ${inr(o.t.total)}, ${PAY[o.pay]}, ${o.ship}\n${o.to.name}, ${o.to.phone}\n${o.to.address}, ${o.to.city}, ${o.to.state} ${o.to.pin}`;
  el.innerHTML = `<div class="band"><div class="wrap"><p>Order ${o.id}</p><h1 tabindex="-1">Thank you, <em>${esc(o.to.name.split(" ")[0])}.</em></h1><p class="sub">${C.demo ? "This is a preview order. No payment was taken and nothing will ship." : `We have your order and will write to ${esc(o.to.email)} when it ships.`}</p></div></div>
  <div class="done"><ol class="track" style="list-style:none;padding:0">${["Order placed", "Packed at the studio", "On its way", "Delivered"].map((s, i) => `<li class="${i ? "" : "on"}">${s}</li>`).join("")}</ol>
  <div class="card">${o.lines.map(l => `<div class="li"><div class="th"><img src="${PIECES[l.id]?.img || ""}" alt=""></div><div><b>${esc(l.name)}</b><small>${esc(l.size)} · Qty ${l.qty}</small></div><span class="pr num">${inr(l.amount)}</span></div>`).join("")}
  <div class="sums num">${o.t.set ? `<div class="g"><span>Set saving</span><span>-${inr(o.t.set)}</span></div>` : ""}${o.t.code ? `<div class="g"><span>Promo code</span><span>-${inr(o.t.code)}</span></div>` : ""}<div><span>${esc(o.ship)}</span><span>${o.t.ship ? inr(o.t.ship) : "Free"}</span></div><div class="tot"><span>Total, ${PAY[o.pay]}</span><span>${inr(o.t.total)}</span></div></div>
  <p>Delivering to ${esc(o.to.address)}, ${esc(o.to.city)}, ${esc(o.to.state)} ${esc(o.to.pin)}</p></div>
  <div class="cta">${/^\d{10,15}$/.test(C.whatsapp) ? `<a class="btn-hot" target="_blank" rel="noopener" href="https://wa.me/${C.whatsapp}?text=${encodeURIComponent(text)}">Send order on WhatsApp</a>` : ""}<a class="btn-dark" href="#shop">Keep shopping</a></div></div>`;
}
const note = C.demo ? `<p class="sample">Placeholder policy. Edit this text in js/app.js before launch.</p>` : "";
const HELP = {
  track: ["Track your order", () => `<p>Enter the order number from your confirmation, for example KS-A1B2C3.</p><form id="trackF"><label class="vh" for="tid">Order number</label><input id="tid" placeholder="KS-" autocomplete="off"><button class="btn-dark">Track</button></form>${store.get("orders", []).length ? `<p><b>Orders on this device</b></p><ul>${store.get("orders", []).map(o => `<li><a class="ul" href="#order/${o.id}">${o.id}</a> ${inr(o.t.total)}, ${new Date(o.at).toLocaleDateString("en-IN")}</li>`).join("")}</ul>` : ""}`],
  exchange: ["Size exchange", () => `${note}<p>Wrong size? Ask for an exchange within 7 days of delivery. We collect the first pair and bring the new one to the same address.</p><ul><li>Keep the tags on and the piece unworn.</li><li>Tell us your order number and the size you need.</li><li>If your size is sold out, you get a full refund.</li></ul>`],
  shipping: ["Shipping and returns", () => `${note}${C.shipping.map(s => `<p><b>${s.name}, ${s.price ? inr(s.price) : "free"}</b><br>${s.note}.</p>`).join("")}<p>Returns are accepted within 7 days if the piece is unworn. Refunds go back to the way you paid.</p>`],
  care: ["Fabric care", () => `<ul><li><b>Block prints (ajrakh):</b> wash separately in cold water for the first few washes, and dry in shade.</li><li><b>Khadi and linen:</b> gentle machine wash, then iron while slightly damp.</li><li><b>Silk:</b> dry clean only. Store folded in cotton cloth.</li><li><b>Chikankari and mirror work:</b> hand wash inside out, do not wring.</li><li><b>Leather juttis and Kolhapuris:</b> keep dry and wipe with a soft cloth.</li></ul>`],
  sizes: ["Size guide", () => `${note}<p>Chest and waist are body measurements in inches.</p><table><tr><th>Size</th><th>S</th><th>M</th><th>L</th><th>XL</th></tr><tr><td>Chest</td><td>36-38</td><td>38-40</td><td>40-42</td><td>42-44</td></tr><tr><td>Waist</td><td>28-30</td><td>30-32</td><td>32-34</td><td>34-36</td></tr></table><p><b>Kids</b></p><table><tr><th>Age</th><th>4-5Y</th><th>6-7Y</th><th>8-9Y</th><th>10-11Y</th></tr><tr><td>Height, cm</td><td>104-110</td><td>116-122</td><td>128-134</td><td>140-146</td></tr><tr><td>Chest</td><td>22-23</td><td>24-25</td><td>26-27</td><td>28-29</td></tr></table>`],
  privacy: ["Privacy", () => `${note}<p>Your bag, recent orders and sound setting are saved in this browser so the store works between visits. Delivery details are used only to fulfil your order.</p>`],
  terms: ["Terms", () => `${note}<p>Prices are in Indian rupees. Add your registered business name, GST details and terms of sale here.</p>`]
};
function buildHelp(k) {
  if (!HELP[k]) k = "track"; const [t, body] = HELP[k];
  $("#view-help").innerHTML = `<div class="band"><div class="wrap"><h1 tabindex="-1">Help <em>desk.</em></h1></div></div><div class="wrap help"><nav aria-label="Help topics">${Object.entries(HELP).map(([i, [n]]) => `<a href="#help/${i}" ${i === k ? 'class="on" aria-current="page"' : ""}>${n}</a>`).join("")}</nav><article><h2>${t}</h2>${body()}</article></div>`;
  const f = $("#trackF"); if (f) f.onsubmit = e => { e.preventDefault(); const v = $("#tid").value.trim().toUpperCase(); if (v) location.hash = "#order/" + encodeURIComponent(v); };
}

/* ---------- routes ---------- */
const views = { shop: buildShop, checkout: buildCheckout, order: buildOrder, help: buildHelp };
let view = "home";
let busyVT = null;
function route(first) {
  const [k, arg] = decodeURIComponent(location.hash.slice(1)).split("/"), next = views[k] ? k : k === "contact" ? view : "home";
  const go = () => show(k, arg, next, first), changed = next !== view;
  if (first || calm || !changed || !document.startViewTransition || document.hidden) return go();
  busyVT?.skipTransition();
  const t = busyVT = document.startViewTransition(go);
  t.ready.catch(() => {}); t.finished.finally(() => { if (busyVT === t) busyVT = null; $$("img").forEach(x => { if (x.style.viewTransitionName) x.style.viewTransitionName = ""; }); });
}
function show(k, arg, next, first) {
  const changed = next !== view; view = next;
  const moving = changed && $$(".lc img").some(x => x.style.viewTransitionName);
  ["home", ...Object.keys(views)].forEach(v => $("#view-" + v).hidden = v !== view);
  if (moving) { $$(".lc img").forEach(x => x.style.viewTransitionName = ""); const im = $(".fig.p0 > img"); if (im) im.style.viewTransitionName = "look"; }
  if (view !== "home" && k === view) { views[view](arg); scrollTo({ top: 0, behavior: "instant" }); if (!first) $(`#view-${view} h1`)?.focus({ preventScroll: true }); }
  else if (k && document.getElementById(k)) {
    const el = document.getElementById(k), jump = () => k === "home" ? scrollTo({ top: 0, behavior: changed ? "instant" : "auto" }) : el.scrollIntoView({ behavior: changed ? "instant" : "auto" });
    changed ? jump() : requestAnimationFrame(jump);
  }
  document.title = { home: "Kings Studio | Contemporary Indian menswear and boyswear", shop: "Shop | Kings Studio", checkout: "Checkout | Kings Studio", order: "Your order | Kings Studio", help: "Help | Kings Studio" }[view];
  spy(); vid(); dispatchEvent(new Event("ks:view"));
}
addEventListener("hashchange", () => route(false));
document.addEventListener("click", e => { const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute("href") === location.hash) { e.preventDefault(); route(false); } });

/* ---------- nav ---------- */
const nav = $("#nav"), links = $("#links"), burger = $("#burger");
burger.onclick = () => { const o = links.classList.toggle("open"); burger.setAttribute("aria-expanded", o); nav.classList.toggle("stuck", o || scrollY > 20); $("use", burger).setAttribute("href", o ? "#i-x" : "#i-menu"); sfx(); };
const shut = () => { if (links.classList.contains("open")) burger.click(); };
links.addEventListener("click", e => { if (e.target.closest("a")) shut(); });
addEventListener("keydown", e => { if (e.key === "Escape") shut(); });
function spy() {
  const inner = view !== "home"; nav.classList.toggle("stuck", inner || scrollY > 20 || links.classList.contains("open"));
  let on = inner ? "" : "home"; $$("[data-track]").forEach(s => { if (s.offsetParent !== null && s.getBoundingClientRect().top < innerHeight * .42) on = inner && s.id !== "contact" ? on : s.id; });
  $$("a", links).forEach(a => { const y = a.dataset.sec === on; a.classList.toggle("on", y); y ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); });
}
let q = false; addEventListener("scroll", () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; spy(); }); } }, { passive: true });

/* ---------- hero video: plays only while visible ---------- */
const hv = $("#heroVid"); let hvSeen = true;
function vid() { if (calm || view !== "home" || !hvSeen) hv.pause(); else hv.play().catch(() => {}); }
new IntersectionObserver(([e]) => { hvSeen = e.isIntersecting; vid(); }).observe(hv);

saveBag(); route(true);
})();
