// Minnal Murali — storm scene, scroll story, effects, call and booking.
{
/* ---------- settings: drop your official hero render here (PNG/WebP data: URI) ---------- */
const HERO_ART = "img/hero.webp"; // official Minnal Murali cutout
const HOTLINE = (window.MM_CONFIG && window.MM_CONFIG.hotline) || "+91 90000 00000";

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = s => document.querySelector(s);
let progress = 0;

if (HERO_ART) { const im = $("#heroArt"); im.src = HERO_ART; im.alt = "Minnal Murali"; im.style.display = "block"; document.querySelectorAll("#fig > :not(#sparks):not(defs)").forEach(e => e.style.display = "none"); }

/* ---------- lightning bolt + flash ---------- */
const boltSvg = $("#bolts"), flashEl = $("#flash"), stage = $("#stage");
function boltPath(x0, y0, x1, y1, rough) {
  let pts = [[x0, y0]], n = 14;
  for (let i = 1; i < n; i++) { const t = i / n; pts.push([x0 + (x1 - x0) * t + (Math.random() - .5) * rough, y0 + (y1 - y0) * t]); }
  pts.push([x1, y1]);
  return "M" + pts.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L");
}
function strike(power = 1, xFrac, toY) {
  const W = innerWidth, H = innerHeight;
  const x = (xFrac ?? (.15 + Math.random() * .7)) * W, endY = toY ?? H * (.45 + Math.random() * .4);
  boltSvg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const main = boltPath(x, -10, x + (Math.random() - .5) * 220, endY, 70);
  const bx = x + (Math.random() - .5) * 60, by = endY * .4;
  const branch = boltPath(bx, by, bx + (Math.random() - .5) * 260, by + endY * .35, 40);
  boltSvg.innerHTML = `<path d="${main}" stroke="#bfe9ff" stroke-width="${3 * power + 1}" fill="none" style="filter:drop-shadow(0 0 8px #8fd8ff) drop-shadow(0 0 24px #4aa8ff)"/><path d="${branch}" stroke="#bfe9ff" stroke-width="${1.5 * power}" fill="none" opacity=".8" style="filter:drop-shadow(0 0 6px #8fd8ff)"/>`;
  flashEl.style.setProperty("--fx", (x / W * 100) + "%");
  storm.flash = Math.max(storm.flash, power);
  if (window.gsap) {
    gsap.killTweensOf([flashEl, boltSvg, document.documentElement]);
    gsap.timeline()
      .set([flashEl, boltSvg], { opacity: 0 })
      .to(flashEl, { opacity: .9 * power, duration: .05 }).to(boltSvg, { opacity: 1, duration: .03 }, 0)
      .to(flashEl, { opacity: .2, duration: .08 }).to(flashEl, { opacity: .7 * power, duration: .05 })
      .to([flashEl, boltSvg], { opacity: 0, duration: .5, ease: "power2.out" });
    gsap.fromTo(document.documentElement, { "--lit": power }, { "--lit": 0, duration: .9, ease: "power2.out" });
  } else { boltSvg.style.opacity = 1; setTimeout(() => boltSvg.style.opacity = 0, 200); }
}

/* ---------- Three.js storm: 3D rain + cloud sprites ---------- */
const storm = { flash: 0 };
(function initStorm() {
  const cv = $("#storm");
  if (!window.THREE) return;
  const renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: false, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0a1024, .022);
  const cam = new THREE.PerspectiveCamera(62, 1, .1, 200);

  // cloud texture from canvas noise
  const tc = document.createElement("canvas"); tc.width = tc.height = 128;
  const g = tc.getContext("2d");
  for (let i = 0; i < 26; i++) {
    const x = 30 + Math.random() * 68, y = 34 + Math.random() * 60, r = 18 + Math.random() * 26;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, "rgba(255,255,255,.35)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  const ctex = new THREE.CanvasTexture(tc);
  const clouds = [];
  const isSmall = innerWidth < 700;
  for (let i = 0; i < (isSmall ? 18 : 32); i++) {
    const m = new THREE.SpriteMaterial({ map: ctex, color: 0x3a4a78, transparent: true, opacity: .22 + Math.random() * .2, depthWrite: false });
    const s = new THREE.Sprite(m);
    const sc = 18 + Math.random() * 26;
    s.scale.set(sc * 1.6, sc, 1);
    s.position.set((Math.random() - .5) * 120, 14 + Math.random() * 16, -10 - Math.random() * 70);
    s.userData = { base: .2 + Math.random() * .12, drift: (Math.random() - .5) * .8 };
    scene.add(s); clouds.push(s);
  }
  // rain as line segments
  const N = isSmall ? 2600 : 6000;
  const pos = new Float32Array(N * 6), vel = new Float32Array(N);
  const resetDrop = (i, top) => {
    const x = (Math.random() - .5) * 90, y = top ? 30 + Math.random() * 10 : -15 + Math.random() * 50, z = -50 + Math.random() * 58;
    pos.set([x, y, z, x + .25, y - 1.1, z], i * 6); vel[i] = 32 + Math.random() * 20;
  };
  for (let i = 0; i < N; i++) resetDrop(i, false);
  const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const rmat = new THREE.LineBasicMaterial({ color: 0x9fc4ff, transparent: true, opacity: .45 });
  scene.add(new THREE.LineSegments(rg, rmat));
  const amb = new THREE.AmbientLight(0xffffff, 1); scene.add(amb);

  function size() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  size(); addEventListener("resize", size);

  let last = performance.now(), mx = 0, my = 0;
  addEventListener("pointermove", e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const p = progress;
    // camera descends from inside the storm to the land as the story plays
    const camY = 26 - p * 22, camZ = 12 - p * 6;
    cam.position.x += ((mx * 4) - cam.position.x) * .04;
    cam.position.y += ((camY - my * 2) - cam.position.y) * .08;
    cam.position.z = camZ;
    cam.lookAt(cam.position.x * .3, camY - 4 + p * 6, -40);
    if (!reduce) {
      for (let i = 0; i < N; i++) {
        const o = i * 6, d = vel[i] * dt;
        pos[o + 1] -= d; pos[o + 4] -= d; pos[o] += d * .22; pos[o + 3] += d * .22;
        if (pos[o + 4] < -16) resetDrop(i, true);
      }
      rg.attributes.position.needsUpdate = true;
    }
    storm.flash *= .9;
    const f = storm.flash;
    for (const c of clouds) {
      c.position.x += c.userData.drift * dt; if (c.position.x > 65) c.position.x = -65; if (c.position.x < -65) c.position.x = 65;
      const b = c.userData.base + f * 1.4;
      c.material.color.setRGB(b * .9, b * 1.05, b * 1.5);
    }
    rmat.opacity = .35 + f * .5;
    renderer.render(scene, cam);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

/* ---------- hero sparks ---------- */
const sparks = $("#sparks");
function crackle() {
  let d = "";
  for (let k = 0; k < 3; k++) {
    const sx = 40 + Math.random() * 120, sy = 30 + Math.random() * 330;
    let p = `M${sx} ${sy}`, x = sx, y = sy;
    for (let j = 0; j < 4; j++) { x += (Math.random() - .5) * 34; y += (Math.random() - .5) * 34; p += ` L${x.toFixed(0)} ${y.toFixed(0)}`; }
    d += `<path d="${p}" opacity="${(.4 + Math.random() * .6).toFixed(2)}"/>`;
  }
  sparks.innerHTML = d;
}
if (!reduce) setInterval(crackle, 110); else crackle();

/* ---------- scroll story (GSAP + ScrollTrigger + Lenis) ---------- */
const hasGsap = window.gsap && window.ScrollTrigger;
if (hasGsap) {
  gsap.registerPlugin(ScrollTrigger);
  if (window.Lenis && !reduce) {
    const lenis = new Lenis({ lerp: .09, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
      const t = document.querySelector(a.getAttribute("href")); if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: a.getAttribute("href") === "#intro" ? 0 : -60 }); }
    }));
  }
  const hero = $("#hero"), far = $(".l-hills"), near = $(".l-village");
  const W = () => innerWidth, H = () => innerHeight;
  gsap.set(hero, { x: 0, y: () => -H() * .62, scale: .26, rotate: -6, "--trail": .6 });
  gsap.set(far, { yPercent: 45 }); gsap.set(near, { yPercent: 100, scale: 1.25, transformOrigin: "50% 100%" }); gsap.set("#sky", { scale: 1.15, yPercent: 6 });
  gsap.set(["#cap1", "#cap2"], { y: 40 });
  // before scrolling: he circles inside the storm cloud
  const hover = gsap.to("#bob", { keyframes: { x: [0, 60, 0, -60, 0], y: [0, -24, -8, -24, 0] }, duration: 4, repeat: -1, ease: "sine.inOut" });

  const fwd = fn => () => { if (st && st.direction > 0) fn(); };
  let st;
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: "#intro", start: "top top", end: () => "+=" + innerHeight * 3.6, scrub: .8, pin: true, anticipatePin: 1, invalidateOnRefresh: true,
      onUpdate: self => { progress = self.progress; falling = self.progress > .08 && self.progress < tl.labels.impact / tl.duration(); hover.paused(self.progress > .02); if (self.progress < .02) hover.resume(); if (self.direction < 0 && self.progress < tl.labels.impact / tl.duration()) resetImpact(); }
    }
  });
  st = tl.scrollTrigger;
  tl.to("#hint", { opacity: 0, duration: .4 }, 0)
    .to("#title", { y: -160, opacity: 0, scale: .9, duration: 1.4, ease: "power1.in" }, .2)
    .to("#bob", { x: 0, y: 0, duration: .5 }, .2)
    .to("#cap1", { opacity: 1, y: 0, duration: .7 }, 1.2)
    .to("#cap1", { opacity: 0, y: -30, duration: .5 }, 3.6)
    .to("#sky", { scale: 1, yPercent: -4, duration: 6.5 }, 0)
    .to(far, { yPercent: 0, duration: 5, ease: "power2.out" }, .8)
    .to(near, { yPercent: 0, scale: 1, duration: 5.4, ease: "power2.out" }, 1)
    .to(hero, { "--trail": 1, duration: .4 }, .8)
    // zig-zag through the lightning
    .to(hero, { x: () => -W() * .2, y: () => -H() * .48, scale: .38, rotate: -24, duration: 1.1, ease: "power1.inOut" }, .9)
    .call(fwd(() => strike(1, .3, H() * .45)), null, 1.9)
    .to(hero, { x: () => W() * .18, y: () => -H() * .32, scale: .55, rotate: 22, duration: 1.1, ease: "power1.inOut" }, 2)
    .call(fwd(() => strike(1, .7, H() * .6)), null, 3)
    .to(hero, { x: () => -W() * .08, y: () => -H() * .17, scale: .74, rotate: -12, duration: 1, ease: "power1.inOut" }, 3.1)
    .call(fwd(() => strike(.9, .42, H() * .7)), null, 4)
    // the dive
    .to(hero, { x: 0, y: 0, scale: 1, rotate: 0, duration: 1.1, ease: "power3.in" }, 4.1)
    .addLabel("impact", 5.2)
    .call(fwd(impact), null, "impact")
    .to(hero, { "--trail": 0, duration: .4 }, "impact")
    .fromTo("#ring", { scale: 0, opacity: 1 }, { scale: 6, opacity: 0, duration: 1.2, ease: "power2.out" }, "impact")
    .fromTo("#ring2", { scale: 0, opacity: .8 }, { scale: 9, opacity: 0, duration: 1.6, ease: "power2.out" }, 5.35)
    .fromTo("#gglow", { opacity: 0 }, { opacity: 1, duration: .2 }, "impact")
    .to("#gglow", { opacity: .45, duration: 1 }, 5.4)
    .to(near, { scale: 1.04, duration: 2.6, ease: "power1.out" }, 5.4)
    .to("#cap2", { opacity: 1, y: 0, duration: .8 }, 5.8)
    .to({}, { duration: 1.6 });

  // mouse 3D parallax on the layers (inner wrappers so it doesn't fight the scroll tweens)
  const movers = [...document.querySelectorAll(".layer")].map(l => ({ d: +l.dataset.depth, x: gsap.quickTo(l.firstElementChild, "x", { duration: .8, ease: "power3" }), y: gsap.quickTo(l.firstElementChild, "y", { duration: .8, ease: "power3" }) }));
  gsap.set("#tilt", { transformPerspective: 700 }); const hx = gsap.quickTo("#tilt", "rotationY", { duration: .6 }), hy = gsap.quickTo("#tilt", "rotationX", { duration: .6 });
  if (!reduce) addEventListener("pointermove", e => {
    const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
    movers.forEach(m => { m.x(-nx * m.d); m.y(-ny * m.d * .4); }); hx(nx * 40); hy(-ny * 14);
  });

  // ambient storm flashes while the hero is still in the sky
  (function ambient() { if (progress < .55 && !reduce) strike(.35 + Math.random() * .3); setTimeout(ambient, 2600 + Math.random() * 4200); })();
  setTimeout(() => strike(.8, .5), 600);

  // reveal sections
  gsap.utils.toArray(".card,.callbox,#bookForm,.steps li,.sec-h,.lead").forEach(el => gsap.from(el, { y: 50, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } }));
} else {
  $("#title").style.position = "absolute";
}

/* ---------- particles: rain splashes, speed lines, impact debris ---------- */
var falling = false;
const fxc = $("#fx"), fx = fxc.getContext("2d"), parts = [];
function fxSize() { fxc.width = fxc.clientWidth; fxc.height = fxc.clientHeight; }
fxSize(); addEventListener("resize", fxSize);
function burst(cx, cy) {
  for (let i = 0; i < 110; i++) { const a = Math.PI + Math.random() * Math.PI, v = 4 + Math.random() * 14; parts.push({ k: "spark", x: cx, y: cy, vx: Math.cos(a) * v * 1.4, vy: Math.sin(a) * v, l: 0, m: 30 + Math.random() * 30 }); }
  for (let i = 0; i < 60; i++) { const a = Math.PI * 1.05 + Math.random() * Math.PI * .9, v = 3 + Math.random() * 9; parts.push({ k: "mud", x: cx + (Math.random() - .5) * 60, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 1.3, l: 0, m: 50 + Math.random() * 30, r: 2 + Math.random() * 5 }); }
  for (let i = 0; i < 4; i++) parts.push({ k: "ripple", x: cx + (Math.random() - .5) * 200, y: cy + Math.random() * 20, l: -i * 6, m: 50 });
}
function heroPoint() { const r = $("#hero").getBoundingClientRect(), s = fxc.getBoundingClientRect(); return { x: r.left + r.width / 2 - s.left, y: r.bottom - s.top - r.height * .04, w: r.width, top: r.top - s.top }; }
function impact() {
  strike(1.5, .5, innerHeight * .9);
  const p = heroPoint(); burst(p.x, p.y);
  gsap.fromTo(stage, { x: -22, y: 12 }, { x: 0, y: 0, duration: .9, ease: "elastic.out(1,.18)" });
  gsap.fromTo("#tilt", { scaleY: .72, scaleX: 1.22 }, { scaleY: 1, scaleX: 1, duration: 1, ease: "elastic.out(1,.35)" });
  gsap.to("#cracks path", { strokeDashoffset: 0, duration: .35, stagger: .04, ease: "power2.out" });
  gsap.to("#cracks", { opacity: .55, duration: 1.4, delay: .5 });
  if (navigator.vibrate) try { navigator.vibrate(60); } catch {}
}
function resetImpact() { gsap.set("#cracks path", { strokeDashoffset: 1 }); gsap.set("#cracks", { opacity: 1 }); }
(function fxLoop() {
  const w = fxc.width, h = fxc.height; fx.clearRect(0, 0, w, h);
  if (!reduce) {
    // rain hitting the road
    const ground = progress > .3;
    for (let i = 0; i < (ground ? 4 : 0); i++) parts.push({ k: "drop", x: Math.random() * w, y: h * (.72 + Math.random() * .26), l: 0, m: 14 });
    // speed lines while he dives
    if (falling) { const p = heroPoint(); fx.strokeStyle = "rgba(200,235,255,.55)"; fx.lineWidth = 2; for (let i = 0; i < 10; i++) { const x = p.x + (Math.random() - .5) * p.w * 2.4, y = p.top - Math.random() * 120, L = 60 + Math.random() * 160; fx.globalAlpha = .25 + Math.random() * .5; fx.beginPath(); fx.moveTo(x, y); fx.lineTo(x, y - L); fx.stroke(); } fx.globalAlpha = 1; }
  }
  for (let i = parts.length - 1; i >= 0; i--) {
    const q = parts[i]; q.l++;
    if (q.l > q.m) { parts.splice(i, 1); continue; }
    if (q.l < 0) continue;
    const t = q.l / q.m;
    if (q.k === "spark") { q.x += q.vx; q.y += q.vy; q.vy += .45; q.vx *= .97; fx.strokeStyle = `rgba(200,240,255,${1 - t})`; fx.lineWidth = 2.2; fx.beginPath(); fx.moveTo(q.x, q.y); fx.lineTo(q.x - q.vx * 1.8, q.y - q.vy * 1.8); fx.stroke(); }
    else if (q.k === "mud") { q.x += q.vx; q.y += q.vy; q.vy += .5; fx.fillStyle = `rgba(120,52,30,${1 - t})`; fx.beginPath(); fx.arc(q.x, q.y, q.r, 0, 7); fx.fill(); }
    else if (q.k === "ripple") { fx.strokeStyle = `rgba(160,220,255,${.8 * (1 - t)})`; fx.lineWidth = 2; fx.beginPath(); fx.ellipse(q.x, q.y, 20 + t * 260, 4 + t * 40, 0, 0, 7); fx.stroke(); }
    else if (q.k === "drop") { fx.strokeStyle = `rgba(190,220,255,${.6 * (1 - t)})`; fx.lineWidth = 1.2; fx.beginPath(); fx.ellipse(q.x, q.y, 2 + t * 9, 1 + t * 2.5, 0, 0, 7); fx.stroke(); }
  }
  requestAnimationFrame(fxLoop);
})();
// after landing he keeps breathing with power
if (window.gsap && !reduce) gsap.to("#fig, #heroArt", { scale: 1.02, duration: 1.6, yoyo: true, repeat: -1, ease: "sine.inOut", transformOrigin: "50% 100%" });

/* ---------- 3D tilt cards ---------- */
document.querySelectorAll(".card").forEach(c => {
  c.addEventListener("pointermove", e => {
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    c.style.transform = `rotateY(${(x - .5) * 14}deg) rotateX(${(.5 - y) * 12}deg)`;
    c.style.setProperty("--mx", x * 100 + "%"); c.style.setProperty("--my", y * 100 + "%");
  });
  c.addEventListener("pointerleave", () => c.style.transform = "");
});

/* ---------- call ---------- */
$("#hotline").textContent = HOTLINE;
$("#callBtn").href = "tel:" + HOTLINE.replace(/[^\d+]/g, "");
$("#callBtn").addEventListener("click", () => strike(1, .5));
$("#copyNum").addEventListener("click", async e => {
  try { await navigator.clipboard.writeText(HOTLINE); e.target.textContent = "Copied"; } catch { e.target.textContent = HOTLINE; }
  setTimeout(() => e.target.textContent = "Copy number", 2000);
});

/* ---------- booking (saved to the artifact database) ---------- */
const KINDS = ["Flood rescue", "Fire", "Fallen tree / road", "Stranded", "Lost person or pet", "Escort", "Event protection", "Other"];
$("#kinds").innerHTML = KINDS.map((k, i) => `<input type="radio" name="kind" id="k${i}" value="${k}"${i === 0 ? " checked" : ""}><label for="k${i}">${k}</label>`).join("");
try { const today = new Date(); $("#f-date").min = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`; } catch {}

let dbP = null, userP = null;
if (window.claude && claude.use) { dbP = claude.use("db"); userP = claude.use("user"); }
const CFG = window.MM_CONFIG || {};
let sbClient = null;
function loadScript(src) { return new Promise((res, rej) => { const t = document.createElement("script"); t.src = src; t.onload = res; t.onerror = rej; document.head.appendChild(t); }); }
async function saveBooking(row) {
  // 1) Supabase (production / Vercel): set supabaseUrl + supabaseAnonKey in config.js
  if (CFG.supabaseUrl && CFG.supabaseAnonKey) {
    if (!sbClient) { if (!window.supabase) await loadScript("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js"); sbClient = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey); }
    const { error } = await sbClient.from("bookings").insert({ ref: row.ref, name: row.name, phone: row.phone, place: row.place, kind: row.kind, urgency: row.urgency, date: row.date || null, time: row.time || null, details: row.details || null });
    if (error) throw error;
    return;
  }
  // 2) Claude artifact database (when hosted on claude.ai)
  if (dbP) {
    const db = await Promise.race([dbP, new Promise(r => setTimeout(() => r(null), 10000))]);
    const user = userP ? await Promise.race([userP, new Promise(r => setTimeout(() => r(null), 5000))]) : null;
    const uid = db && user ? await user.id() : null;
    if (db && uid) { await db.collection("requests").doc(uid).set({ ...row, status: "new", at: Date.now() }); return; }
  }
  throw new Error("nobackend");
}
const form = $("#bookForm"), status = $("#status"), sendBtn = $("#sendBtn");
const say = (t, cls) => { status.textContent = t; status.className = "status " + (cls || ""); };

form.addEventListener("submit", async e => {
  e.preventDefault();
  const v = id => $(id).value.trim();
  const data = { name: v("#f-name"), phone: v("#f-phone"), place: v("#f-place"), kind: (form.querySelector('input[name=kind]:checked') || {}).value || "Other", urgency: $("#f-urg").value, date: v("#f-date"), time: v("#f-time"), details: v("#f-msg") };
  if (!data.name || !data.phone || !data.place) { say("Please fill in your name, phone and place so he can find you.", "err"); (!data.name ? $("#f-name") : !data.phone ? $("#f-phone") : $("#f-place")).focus(); return; }
  if (!/^[+\d][\d\s-]{6,}$/.test(data.phone)) { say("That phone number doesn't look right.", "err"); $("#f-phone").focus(); return; }
  sendBtn.disabled = true; say("Sending the signal…");
  const ref = "MM-" + Date.now().toString(36).toUpperCase().slice(-6);
  try {
    await saveBooking({ ...data, ref });
    strike(1.2, .5);
    say("", ""); $("#ref").textContent = ref;
    [...form.children].forEach(c => { if (c.id !== "done") c.style.display = "none"; });
    $("#done").style.display = "block";
  } catch (err) {
    say(err && err.message === "nobackend"
      ? "Bookings aren't switched on yet — please call the hotline above."
      : "The storm blocked the signal. Please try again, or call the hotline.", "err");
  } finally { sendBtn.disabled = false; }
});
$("#again").addEventListener("click", () => {
  form.reset(); $("#done").style.display = "none";
  [...form.children].forEach(c => { if (c.id !== "done") c.style.display = ""; });
  $("#k0").checked = true; $("#f-name").focus();
});

addEventListener("load", () => window.ScrollTrigger && ScrollTrigger.refresh());
}
