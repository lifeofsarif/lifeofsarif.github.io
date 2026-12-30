const P = window.PROJECTS, ME = window.PROFILE, app = document.getElementById("app");
const poster = id => `media/poster/${id}.jpg`, loop = id => `media/loop/${id}.mp4`, film = id => `media/video/${id}.mp4`;
const more = '<span class="more">Discover the project <i>→</i></span>';
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

document.getElementById("contact").innerHTML = `<h2><a href="mailto:${ME.email}">${ME.email}</a></h2>
<nav>${ME.links.map(([n,u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join("")}</nav>
<small>© ${new Date().getFullYear()} ${ME.name} · ${ME.city}. Brands and campaign materials belong to their respective owners.</small>`;

const pages = {
  index() {
    const hero = P.filter(p => p.featured);
    const cats = ["All", ...new Set(P.map(p => p.cat))];
    app.innerHTML = `<section class="hero">
      ${hero.map(p => `<a class="slide" href="project.html?id=${p.id}">
        <video muted loop playsinline preload="none" poster="${poster(p.videos[0][0])}" src="${loop(p.videos[0][0])}"></video>
        <div class="text"><div class="kicker">${p.cat}</div><h2>${p.brand} – ${p.title}</h2><p>${p.summary}</p>${more}</div></a>`).join("")}
      <div class="thumbs">${hero.map(p => `<button aria-label="${p.brand} ${p.title}"><img src="${poster(p.videos[0][0])}" alt=""></button>`).join("")}</div>
      <button class="pause">Pause</button></section>
    <section class="wrap"><div class="grid">
      ${P.map(p => `<a class="card" data-cat="${p.cat}" href="project.html?id=${p.id}">
        <div class="shot"><img loading="lazy" src="${poster(p.videos[0][0])}" alt="${p.brand} ${p.title}"><video muted loop playsinline preload="none" data-src="${loop(p.videos[0][0])}"></video></div>
        <h3>${p.brand} – ${p.title}</h3><p>${p.summary}</p>${more}</a>`).join("")}
    </div><div class="tabs">${cats.map((c,i) => `<button class="${i ? "" : "on"}">${c}</button>`).join("")}</div></section>`;

    const slides = [...app.querySelectorAll(".slide")], dots = [...app.querySelectorAll(".thumbs button")], btn = app.querySelector(".pause");
    let i = 0, timer, paused = calm;
    const show = n => {
      i = n; clearInterval(timer);
      slides.forEach((s,k) => { s.classList.toggle("on", k === n); dots[k].classList.toggle("on", k === n);
        const v = s.querySelector("video"); k === n && !paused ? v.play().catch(() => {}) : v.pause(); });
      btn.textContent = paused ? "Play" : "Pause";
      if (!paused) timer = setInterval(() => show((i + 1) % slides.length), 6000);
      if (window.gsap && !calm) gsap.from(slides[n].querySelector(".text").children, {y:28, opacity:0, stagger:.08, duration:.7, delay:.15});
    };
    dots.forEach((d,n) => d.onclick = () => show(n));
    btn.onclick = () => { paused = !paused; show(i); };
    show(0);

    app.querySelectorAll(".card").forEach(c => {
      const v = c.querySelector("video");
      c.onmouseenter = () => { if (!v.src) v.src = v.dataset.src; v.play().then(() => v.classList.add("ready")).catch(() => {}); };
      c.onmouseleave = () => v.pause();
    });
    app.querySelectorAll(".tabs button").forEach(b => b.onclick = () => {
      app.querySelectorAll(".tabs button").forEach(x => x.classList.toggle("on", x === b));
      app.querySelectorAll(".card").forEach(c => c.hidden = b.textContent !== "All" && c.dataset.cat !== b.textContent);
      window.ScrollTrigger && ScrollTrigger.refresh();
    });
  },

  project() {
    const n = Math.max(0, P.findIndex(p => p.id === new URLSearchParams(location.search).get("id")));
    const p = P[n], prev = P[(n - 1 + P.length) % P.length], next = P[(n + 1) % P.length];
    document.title = `${p.brand} – ${p.title} — ${ME.name}`;
    app.innerHTML = `<section class="wrap"><div class="head"><div class="kicker">${p.cat}</div><h1>${p.brand} – ${p.title}</h1><p>${p.summary}</p></div>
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

if (window.gsap && window.ScrollTrigger && !calm) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.utils.toArray(".card,.films figure,.row").forEach(el =>
    gsap.from(el, {y:40, opacity:0, duration:.8, ease:"power2.out", scrollTrigger:{trigger:el, start:"top 92%", once:true}}));
}
