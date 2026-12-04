// ---------- Globe ----------
const R = 268;
const svg = d3.select("#globe");
const info = document.getElementById("info");
const proj = d3.geoOrthographic().scale(R).translate([300, 300]).rotate([-10, -25]).clipAngle(90);
const path = d3.geoPath(proj), grat = d3.geoGraticule10(), sphere = { type: "Sphere" };
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
let spin = !reducedMotion;
let land, mk;

Promise.all([d3.json("data/countries.json"), d3.json("data/borders.geojson")])
    .then(([countries, borders]) => init(countries, borders))
    .catch(() => { info.innerHTML = '<p class="hint">Could not load the data files. Open the page through a local server (see README).</p>'; });

function init(countries, borders) {
    land = svg.select("#land").selectAll("path").data(borders.features).join("path").attr("class", "land");
    mk = svg.select("#mks").selectAll("g").data(countries).join("g")
        .attr("class", "mk").attr("tabindex", 0).attr("role", "button")
        .attr("aria-label", d => d.name + ": " + d.festival);
    mk.append("circle").attr("class", "halo").attr("r", 15);
    mk.append("circle").attr("class", "core").attr("r", 6);
    mk.on("click", (e, d) => show(d)).on("keydown", (e, d) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(d); }
    });
    d3.select("#chips").selectAll("button").data(countries).join("button")
        .attr("type", "button").text(d => d.name).on("click", (e, d) => show(d));
    svg.call(d3.drag().on("start", () => { spin = false; }).on("drag", e => {
        const r = proj.rotate();
        proj.rotate([r[0] + e.dx * 0.4, Math.max(-70, Math.min(70, r[1] - e.dy * 0.4))]);
        draw();
    }));
    d3.timer(() => { if (spin) { const r = proj.rotate(); proj.rotate([r[0] + 0.15, r[1]]); draw(); } });
    draw();
}

function draw() {
    svg.select(".sph").attr("d", path(sphere));
    svg.select(".grat").attr("d", path(grat));
    land.attr("d", path);
    const r = proj.rotate(), ctr = [-r[0], -r[1]];
    mk.each(function (d) {
        const c = [d.lon, d.lat], hide = d3.geoDistance(c, ctr) > 1.5;
        d3.select(this).attr("transform", "translate(" + proj(c) + ")").style("display", hide ? "none" : null);
    });
}

function show(d) {
    spin = false;
    info.innerHTML = "";
    [["h2", d.name], ["p", d.when, "when"], ["h3", d.festival], ["p", d.text]].forEach(([tag, txt, cls]) => {
        const e = document.createElement(tag);
        e.textContent = txt;
        if (cls) e.className = cls;
        info.appendChild(e);
    });
    mk.classed("on", m => m === d);
    land.classed("on", f => f.properties.id === d.id);
    d3.selectAll(".chips button").classed("on", b => b === d);
    const ip = d3.interpolate(proj.rotate(), [-d.lon, -d.lat * 0.8]);
    d3.transition().duration(900).ease(d3.easeCubicInOut).tween("r", () => t => { proj.rotate(ip(t)); draw(); });
}

// ---------- Audio ----------
// Browsers block audio until the user interacts with the page,
// so the ambience starts on the first click, tap or key press.
const ambience = new Audio("sounds/freesound_community-spooky-ambience-49850.mp3");
ambience.volume = 0.2;
ambience.loop = true;
let audioUnlocked = false;

function unlockAudio() {
    if (audioUnlocked) return;
    audioUnlocked = true;
    ambience.play().catch(err => console.warn("Could not play ambience", err));
    ["pointerdown", "keydown"].forEach(t => window.removeEventListener(t, unlockAudio));
}
["pointerdown", "keydown"].forEach(t => window.addEventListener(t, unlockAudio));

const soundFiles = [
    "sounds/dragon-studio-creepy-wind-410541.mp3",
    "sounds/dragon-studio-scary-sound-effect-359877.mp3",
    "sounds/dragon-studio-spooky-scary-sound-410563.mp3"
];

function playRandomSound() {
    if (!audioUnlocked) return;
    const file = soundFiles[Math.floor(Math.random() * soundFiles.length)];
    const sound = new Audio(file);
    sound.volume = 0.4;
    sound.play().catch(err => console.warn("Could not play sound", err));
}

// ---------- Easter eggs ----------
const spiders = ["spider1", "spider2", "spider3"].map(id => document.getElementById(id));
const bats = ["bat1", "bat2", "bat3"].map(id => document.getElementById(id));
const darkBox = document.getElementById("mainbox");
const DARK_FADE_MS = 3000; // must match the transition on #mainbox in styles.css
const DARK_HOLD_MS = 6000; // fully dark time between fade in and fade out

// Restart a CSS animation even if the class is still on the element:
// remove it, force a reflow, then add it again. The class is removed
// again when the animation finishes.
function playAnimation(el, cls) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    el.addEventListener("animationend", () => el.classList.remove(cls), { once: true });
}

function spiderFall() { spiders.forEach(s => playAnimation(s, "slidedown")); }
function batFly() { bats.forEach(b => playAnimation(b, "leftright")); }
// Fades in (3 s), stays dark (6 s), fades out (3 s): 12 s in total.
function darkness() {
    darkBox.classList.add("dark-overlay");
    setTimeout(() => darkBox.classList.remove("dark-overlay"), DARK_FADE_MS + DARK_HOLD_MS);
}

// Every 20 s pick one effect at random (25% each), never the same one twice in a row.
// Visual effects are skipped when the user prefers reduced motion.
const effects = [spiderFall, batFly, darkness, playRandomSound];
let prevAnim = -1;

function randomAnimation() {
    const choices = effects.map((f, i) => i).filter(i => i !== prevAnim);
    const pick = choices[Math.floor(Math.random() * choices.length)];
    prevAnim = pick;
    if (reducedMotion && effects[pick] !== playRandomSound) return;
    effects[pick]();
}
setInterval(randomAnimation, 20000);

// ---------- Pointer tracking (flashlight + eyes) ----------
const eyes = document.querySelectorAll(".eyesocket");
const root = document.documentElement.style;

function trackPointer(x, y) {
    root.setProperty("--x", `${x}px`);
    root.setProperty("--y", `${y}px`);
    eyes.forEach(eye => {
        const rect = eye.getBoundingClientRect();
        const dx = x - (rect.left + rect.width / 2);
        const dy = y - (rect.top + rect.height / 2);
        const angle = Math.atan2(dy, dx);
        const maxOffset = 11 * rect.width / 150; // 11px at the original 150px socket width
        const distance = Math.min(maxOffset, Math.hypot(dx, dy) / 15);
        eye.style.setProperty("--eyeball-x", `${Math.cos(angle) * distance}px`);
        eye.style.setProperty("--eyeball-y", `${Math.sin(angle) * distance}px`);
    });
}

window.addEventListener("mousemove", e => trackPointer(e.clientX, e.clientY));
window.addEventListener("touchmove", e => {
    if (e.touches.length > 0) trackPointer(e.touches[0].clientX, e.touches[0].clientY);
}, { passive: true });

// ---------- Crawling spiders ----------
// Small spiders wander around the page all the time, avoiding the UI.
// Positions are stored relative to the centered layout (the top-center of <main>),
// so when the window is resized they move with the UI, like the eyes do, and they
// scroll with the page. The image (images/crawler-spider.svg) has its head pointing
// up; each element is rotated to face its direction of travel.
const CRAWLER_COUNT = 25;
const CRAWLER_RADIUS = 12;     // half of .crawler size in styles.css
const UI_MARGIN = 12;          // extra gap kept around UI elements
const uiSelectors = ["header h1", "header p", ".globe-wrap", "aside", ".note"];
const crawlerBox = document.getElementById("crawlers");
const layout = document.querySelector("main");
let anchor = { x: 0, y: 0 };   // top-center of <main>, page coordinates
let area = { w: 0, h: 0 };     // page area the spiders may use
let blocked = [];              // UI rectangles relative to anchor, grown by radius + margin

function updateLayout() {
    const m = layout.getBoundingClientRect();
    anchor = { x: m.left + scrollX + m.width / 2, y: m.top + scrollY };
    area = { w: document.documentElement.clientWidth, h: Math.max(innerHeight, m.bottom + scrollY) };
    crawlerBox.style.height = area.h + "px";
    const pad = CRAWLER_RADIUS + UI_MARGIN;
    blocked = uiSelectors.flatMap(sel => [...document.querySelectorAll(sel)]).map(el => {
        const r = el.getBoundingClientRect();
        return {
            left: r.left + scrollX - anchor.x - pad, right: r.right + scrollX - anchor.x + pad,
            top: r.top + scrollY - anchor.y - pad, bottom: r.bottom + scrollY - anchor.y + pad
        };
    });
}

// x, y are relative to the anchor.
function isFree(x, y) {
    const px = anchor.x + x, py = anchor.y + y;
    if (px < CRAWLER_RADIUS || py < CRAWLER_RADIUS ||
        px > area.w - CRAWLER_RADIUS || py > area.h - CRAWLER_RADIUS) return false;
    return !blocked.some(b => x > b.left && x < b.right && y > b.top && y < b.bottom);
}

// Random free spot (relative to the anchor), or null if there is no room.
function freeSpot() {
    for (let i = 0; i < 200; i++) {
        const x = Math.random() * area.w - anchor.x, y = Math.random() * area.h - anchor.y;
        if (isFree(x, y)) return { x, y };
    }
    return null;
}

const crawlers = Array.from({ length: CRAWLER_COUNT }, () => {
    const el = document.createElement("div");
    el.className = "crawler";
    crawlerBox.appendChild(el);
    return {
        el, x: 0, y: 0, placed: false,
        heading: Math.random() * Math.PI * 2,
        speed: 25 + Math.random() * 35,   // px per second
        pause: 0                          // seconds left standing still
    };
});

function moveCrawler(c, dt) {
    if (!c.placed || !isFree(c.x, c.y)) {
        const spot = freeSpot();           // first frame, or the UI/window changed under it
        c.placed = !!spot;
        c.el.style.display = spot ? "" : "none";
        if (!spot) return;
        c.x = spot.x; c.y = spot.y;
    }
    if (c.pause > 0) { c.pause -= dt; return; }
    if (Math.random() < 0.004) { c.pause = 0.5 + Math.random() * 2; return; } // stop now and then
    c.heading += (Math.random() - 0.5) * 3 * dt;                              // wander
    const nx = c.x + Math.cos(c.heading) * c.speed * dt;
    const ny = c.y + Math.sin(c.heading) * c.speed * dt;
    if (isFree(nx, ny)) { c.x = nx; c.y = ny; }
    else c.heading += Math.PI + (Math.random() - 0.5);                         // turn away from edge or UI
}

let lastFrame = performance.now();
function crawl(now) {
    const dt = Math.min(0.1, (now - lastFrame) / 1000);
    lastFrame = now;
    crawlers.forEach(c => {
        moveCrawler(c, dt);
        c.el.style.transform = `translate(${anchor.x + c.x}px, ${anchor.y + c.y}px) rotate(${c.heading + Math.PI / 2}rad)`;
    });
    requestAnimationFrame(crawl);
}

if (!reducedMotion) {
    updateLayout();
    window.addEventListener("resize", updateLayout);
    setInterval(updateLayout, 500); // sidebar height changes when a country is shown
    requestAnimationFrame(crawl);
}
