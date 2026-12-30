const P = window.PROJECTS, ME = window.PROFILE, app = document.getElementById("app");
const poster = id => `media/poster/${id}.jpg`, loop = id => `media/loop/${id}.mp4`, film = id => `media/video/${id}.mp4`;
const more = '<span class="more"><span class="label" data-shuffle>Discover the project</span> <i>→</i></span>';
const AI = "AI Production", tag = p => p.ai ? `${p.cat} · ${AI}` : p.cat;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

document.getElementById("contact").innerHTML = `<h2><a href="mailto:${ME.email}">${ME.email}</a></h2>
${ME.links.length ? `<nav class="links">${ME.links.map(([n,u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join("")}</nav>` : ""}
<p class="spread">Let's make it move</p>
<small>© ${new Date().getFullYear()} ${ME.name} · ${ME.city}. Brands and campaign materials belong to their respective owners.</small>`;

const pages = {
  index() {
    const hero = P.filter(p => p.featured);
    const cats = ["All", ...new Set(P.map(p => p.cat)), ...(P.some(p => p.ai) ? [AI] : [])];
    app.innerHTML = `<section class="hero">
      ${hero.map(p => `<a class="slide" href="project.html?id=${p.id}">
        <video muted playsinline preload="none" poster="${poster(p.videos[0][0])}" src="${film(p.videos[0][0])}"></video>
        <div class="text"><div class="kicker">${tag(p)}</div><h2>${p.brand} – ${p.title}</h2><p>${p.summary}</p>${more}</div></a>`).join("")}
      <div class="thumbs">${hero.map(p => `<button aria-label="${p.brand} ${p.title}"><img src="${poster(p.videos[0][0])}" alt=""><span class="fill"><img src="${poster(p.videos[0][0])}" alt=""></span></button>`).join("")}</div>
      <div class="controls"><button class="sound" aria-pressed="false">Sound off</button><button class="pause">Pause</button></div></section>
    <section class="wrap"><div class="grid">
      ${P.map(p => `<a class="card" data-cat="${p.cat}" data-ai="${!!p.ai}" href="project.html?id=${p.id}">
        <div class="shot"><img loading="lazy" src="${poster(p.videos[0][0])}" alt="${p.brand} ${p.title}"><video muted loop playsinline preload="none" data-src="${loop(p.videos[0][0])}"></video>${p.ai ? `<b class="badge">${AI}</b>` : ""}</div>
        <h3>${p.brand} – ${p.title}</h3><p>${p.summary}</p>${more}</a>`).join("")}
    </div><div class="tabs">${cats.map((c,i) => `<button class="${i ? "" : "on"}">${c}</button>`).join("")}</div></section>`;

    // Hero: tiap slide tampil maksimal CLIP detik, progresnya mengisi thumbnail.
    const CLIP = 10;
    const hs = app.querySelector(".hero"), slides = [...hs.querySelectorAll(".slide")], dots = [...hs.querySelectorAll(".thumbs button")];
    const btn = hs.querySelector(".pause"), snd = hs.querySelector(".sound"), vids = slides.map(s => s.querySelector("video"));
    let i = 0, paused = calm, muted = true, visible = true;
    const sync = () => { vids.forEach((v,k) => { v.muted = muted; k === i && !paused && visible ? v.play().catch(() => {}) : v.pause(); });
      btn.textContent = paused ? "Play" : "Pause"; snd.textContent = muted ? "Sound off" : "Sound on"; snd.setAttribute("aria-pressed", !muted); };
    const show = n => {
      i = (n + slides.length) % slides.length; vids[i].currentTime = 0;
      slides.forEach((s,k) => { s.classList.toggle("on", k === i); dots[k].classList.toggle("on", k === i); dots[k].style.setProperty("--p", 0); });
      sync();
      if (window.gsap && !calm) {
        gsap.fromTo(slides[i].querySelectorAll(".text > *"), {y:30, autoAlpha:0}, {y:0, autoAlpha:1, stagger:.08, duration:.8, ease:"power3.out", delay:.15, overwrite:true});
        gsap.fromTo(vids[i], {scale:1.08}, {scale:1, duration:1.6, ease:"power2.out"});
      }
    };
    const tick = () => {
      const v = vids[i], end = Math.min(v.duration || CLIP, CLIP), pct = Math.min(100, v.currentTime / end * 100);
      dots[i].style.setProperty("--p", pct);
      if (!paused && (pct >= 100 || v.ended)) show(i + 1);
      requestAnimationFrame(tick);
    };
    dots.forEach((d,n) => d.onclick = () => show(n));
    btn.onclick = () => { paused = !paused; sync(); };
    snd.onclick = () => { muted = !muted; sync(); };
    let x0, y0, swiped = false;
    hs.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; swiped = false; }, {passive:true});
    hs.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { swiped = true; show(i + (dx < 0 ? 1 : -1)); } });
    hs.addEventListener("click", e => { if (swiped) { e.preventDefault(); swiped = false; } }, true);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(hs);
    show(0); tick();

    app.querySelectorAll(".card").forEach(c => {
      const v = c.querySelector("video");
      c.onmouseenter = () => { if (!v.src) v.src = v.dataset.src; v.play().then(() => v.classList.add("ready")).catch(() => {}); };
      c.onmouseleave = () => v.pause();
    });
    app.querySelectorAll(".tabs button").forEach(b => b.onclick = () => {
      app.querySelectorAll(".tabs button").forEach(x => x.classList.toggle("on", x === b));
      app.querySelectorAll(".card").forEach(c => c.hidden = b.textContent !== "All" && (b.textContent === AI ? c.dataset.ai !== "true" : c.dataset.cat !== b.textContent));
      if (window.gsap && !calm) gsap.fromTo(app.querySelectorAll(".card:not([hidden])"), {y:30, autoAlpha:0}, {y:0, autoAlpha:1, stagger:.05, duration:.5, ease:"power2.out", overwrite:true});
      window.ScrollTrigger && ScrollTrigger.refresh();
    });
  },

  project() {
    const n = Math.max(0, P.findIndex(p => p.id === new URLSearchParams(location.search).get("id")));
    const p = P[n], prev = P[(n - 1 + P.length) % P.length], next = P[(n + 1) % P.length];
    document.title = `${p.brand} – ${p.title} — ${ME.name} Portfolio`;
    app.innerHTML = `<section class="wrap"><div class="head"><div class="kicker">${tag(p)}</div><h1>${p.brand} – ${p.title}</h1><p>${p.summary}</p></div>
      <div class="films">${p.videos.map(([id,label]) => `<figure><video controls playsinline preload="none" poster="${poster(id)}" src="${film(id)}"></video><h3>${label}</h3></figure>`).join("")}</div>
      <div class="pager"><a href="project.html?id=${prev.id}">← ${prev.brand} ${prev.title}</a><a href="project.html?id=${next.id}">${next.brand} ${next.title} →</a></div></section>`;
    const vids = [...app.querySelectorAll("video")];
    vids.forEach(v => v.onplay = () => vids.forEach(o => o !== v && o.pause()));
  },

  about() {
    const rows = a => a.map(([l,r]) => `<div class="row"><span>${l}</span><span>${r}</span></div>`).join("");
    app.innerHTML = `<section class="wrap about"><img src="assets/portrait.jpg" alt="Portrait of ${ME.name}"><div>
      <div class="kicker">${ME.role} · ${ME.city}</div><h1>${ME.name}</h1>
      <p>I create and develop the concept, then define the look and feel across every channel and medium. I carry the visual execution, directing and collaborating with designers, photographers, filmmakers and editors.</p>
      <p>9 years in design: 5 as a graphic and senior designer and the last 3 as art director. I also take responsive websites and apps from research and design through to code and launch.</p>
      <h3>Experience</h3>${rows([["UNDR Indonesia — Art Director","2024 – Present"],["Limabit — Product Designer (part-time)","2023 – Present"],["CrediBook — Senior Graphic Designer, then Art Director","2021 – 2024"],["Adnomali Creative — Senior Graphic Designer","2020 – 2021"],["Bukalapak — Graphic Designer","2018 – 2020"]])}
      <h3>Capabilities</h3>${rows([["Direction","Concept, key visual, 360 campaigns, team leadership"],["Production","Video, shoot direction, storyboard, motion, retouching"],["Formats","OOH, digital film, TVC, social, POSM, web & app"]])}
      <h3>Education</h3>${rows([["Paramadina University — Bachelor of Design","2021"],["IPB University — Diploma in Management","2017"]])}
    </div></section>`;
  }
};
pages[document.body.dataset.page]();

const G = window.gsap;

// Menu fullscreen dengan link masuk secara 3D
const menu = document.getElementById("menu"), mbtn = document.querySelector(".menu-btn"), mlabel = mbtn.querySelector(".label");
const links = [...menu.querySelectorAll("a")];
const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const scramble = (el, text) => {
  if (calm) return el.textContent = text;
  clearInterval(el._t); let f = 0;
  el._t = setInterval(() => { f++; el.textContent = [...text].map((c,k) => f > 3 + k * 2 ? c : ABC[Math.random() * 26 | 0]).join("");
    if (f > 3 + text.length * 2) clearInterval(el._t); }, 35);
};
const setMenu = open => {
  menu.classList.toggle("open", open); document.body.classList.toggle("locked", open);
  mbtn.setAttribute("aria-expanded", open); scramble(mlabel, open ? "CLOSE" : "MENU");
  if (open && G && !calm) G.fromTo(links, {y:150, z:200, autoAlpha:0}, {y:0, z:0, autoAlpha:1, duration:.628, stagger:.08, ease:"power3.out", overwrite:true});
};
mbtn.onclick = () => setMenu(!menu.classList.contains("open"));
mbtn.onmouseenter = () => scramble(mlabel, menu.classList.contains("open") ? "CLOSE" : "MENU");
links.forEach(a => a.addEventListener("click", () => setMenu(false)));
addEventListener("keydown", e => e.key === "Escape" && setMenu(false));

// Huruf tombol diacak lalu kembali saat hover
document.querySelectorAll("[data-shuffle]").forEach(el => {
  const text = el.textContent, host = el.closest("a") || el;
  host.addEventListener("mouseenter", () => scramble(el, text));
});

// Transisi fade antar halaman
document.addEventListener("click", e => {
  const a = e.target.closest("a[href]");
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
  const u = new URL(a.href, location.href);
  if (u.protocol !== location.protocol || u.host !== location.host || (u.pathname === location.pathname && u.search === location.search)) return;
  e.preventDefault(); document.body.classList.add("leaving"); setTimeout(() => location.href = a.href, 300);
});
addEventListener("pageshow", () => document.body.classList.remove("leaving"));

if (G && window.ScrollTrigger && !calm) {
  G.registerPlugin(ScrollTrigger);
  G.set(".card,.films figure,.row", {autoAlpha:0, y:40});
  ScrollTrigger.batch(".card,.films figure,.row", {once:true, start:"top 92%",
    onEnter: els => G.to(els, {autoAlpha:1, y:0, stagger:.05, duration:.5, ease:"power2.out", overwrite:true})});

  // Judul besar: kata-katanya merenggang dari tengah ke selebar layar mengikuti scroll
  if (window.SplitText && window.Flip) {
    G.registerPlugin(SplitText, Flip);
    document.fonts.ready.then(() => document.querySelectorAll(".spread").forEach(el => {
      const words = new SplitText(el, {type:"words", wordsClass:"word"}).words;
      el.classList.add("split");
      const state = Flip.getState(words);
      el.classList.add("justified");
      Flip.from(state, {ease:"none", scrollTrigger:{trigger:el, start:"top 100%", end:"top 65%", scrub:true}});
    }));
  }
}
