const R = 268;
const svg = d3.select("#globe");
const info = document.getElementById("info");
const proj = d3.geoOrthographic().scale(R).translate([300, 300]).rotate([-10, -25]).clipAngle(90);
const path = d3.geoPath(proj), grat = d3.geoGraticule10(), sphere = { type: "Sphere" };
let spin = !matchMedia("(prefers-reduced-motion:reduce)").matches;
let land, mk;
let prevanim=-1;
setInterval(randomanimation,20000);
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
        const r =proj.rotate();
        proj.rotate([r[0] + e.dx * .4, Math.max(-70, r[1] - e.dy * .4)]);
        draw();         
}));
    d3.timer(() => { if (spin) { const r = proj.rotate(); proj.rotate([r[0] + .15, r[1]]); draw(); } });
    draw();
}
const audio = new Audio("/sounds/freesound_community-spooky-ambience-49850.mp3");
audio.volume = 0.2;
audio.loop=true;
audio.play()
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
const setLightPosition = (x, y) => {
      document.documentElement.style.setProperty('--x', `${x}px`);
      document.documentElement.style.setProperty('--y', `${y}px`);
    };

    window.addEventListener('mousemove', (e) => {
      setLightPosition(e.clientX, e.clientY);
    });

    window.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) {
        setLightPosition(e.touches[0].clientX, e.touches[0].clientY);
      }
    });
function randomanimation(){
    let num = Math.floor(Math.random()*100);
    if (prevanim==0){
        spiderfall();
        prevanim=-1;
    }else if(prevanim==1){
        batfly();
        prevanim=-1;
    }else if(prevanim==2){
        darkness();
        prevanim=-1;
    }
    if (prevanim==-1){
        if (num<25){
            spiderfall();
            prevanim=0;
        }else if (num<50){
            batfly();
            prevanim=1;
        }else if (num<75){
            darkness();
            prevanim=2;
        }else{
            playRandomSound()
            prevanim=-1;
        }
    }
}
function spiderfall(){
    let spider1= document.getElementById("spider1");
    let spider2= document.getElementById("spider2");
    let spider3= document.getElementById("spider3");
    spider1.classList.toggle('slidedown');
    spider2.classList.toggle('slidedown');
    spider3.classList.toggle('slidedown');
}
function batfly(){
    let bat1 = document.getElementById("bat1");
    let bat2 = document.getElementById("bat2");
    let bat3 = document.getElementById("bat3");
    bat1.classList.toggle('leftright');
    bat2.classList.toggle('leftright');
    bat3.classList.toggle('leftright');
}
function darkness(){
    let main = document.getElementById("mainbox");
    main.classList.toggle("dark-overlay")
}
const eyes = document.querySelectorAll('.eyesocket');

    const moveEyes = (clientX, clientY) => {
      eyes.forEach((eye) => {
        const rect = eye.getBoundingClientRect();
        const eyeCenterX = rect.left + rect.width / 2;
        const eyeCenterY = rect.top + rect.height / 2;

        const dx = clientX - eyeCenterX;
        const dy = clientY - eyeCenterY;
        const angle = Math.atan2(dy, dx);

        const distance = Math.min(11, Math.hypot(dx, dy) / 15);
        const x = Math.cos(angle) * distance;
        const y = Math.sin(angle) * distance;

        eye.style.setProperty('--eyeball-x', `${x}px`);
        eye.style.setProperty('--eyeball-y', `${y}px`);
      });
    };

    window.addEventListener('mousemove', (e) => {
      moveEyes(e.clientX, e.clientY);
    });

    window.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) {
        moveEyes(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
const soundFiles = [
      '/sounds/dragon-studio-creepy-wind-410541.mp3',
      '/sounds/dragon-studio-scary-sound-effect-359877.mp3',
      '/sounds/dragon-studio-spooky-scary-sound-410563.mp3'
];
function playRandomSound() {
      const randomFile = soundFiles[Math.floor(Math.random() * soundFiles.length)];
      const audio = new Audio(randomFile);
      audio.volume = 0.4;
      audio.play().catch((err) => {
        console.warn('Error during playing sound', err);
      });
      scheduleNextSound();
    }