/*
  Suivi EVA en direct, secteur 7

  STATUT : statut "en-cours" ou "terminee". En fin d'EVA, passer à "terminee" et renseigner `fin`.
  Aperçu sans rien modifier : ajouter ?statut=terminee à l'adresse.

  Ajouter une mise à jour : copier un bloc dans `majs` (l'ordre n'a pas d'importance, le tri est automatique).
    pos : position de l'équipe sur la carte, en coordonnées de la carte (x de 0 à 1000, y de 0 à 640).
          Une case de la grille = 100 unités = 200 m.
    source : "transmission" (message de l'équipage), "telemetrie" (données automatiques) ou "cca".
  Ajouter une image : renseigner `src` dans `images` (fichier dans assets/eva/). Sans `src`, un cadre
  « en cours de réception » s'affiche.

  Dates en UTC, format ISO : "2079-12-03T22:01:00Z"
*/
const EVA = {
  id: "EVA-01",
  statut: "en-cours", // "en-cours" | "terminee"
  debut: "2079-12-03T21:32:00Z",
  fin: null,

  equipe: [
    { nom: "Lt. A. Laurent", court: "Laurent", role: "Pilote EVA", o2: 81, fc: 104 },
    { nom: "Spc. T. Wong", court: "Wong", role: "Ingénieur de bord", o2: 79, fc: 98 },
  ],

  carte: {
    depart: { x: 140, y: 520, label: "Départ · site Delta" },
    cible: { x: 790, y: 205, label: "Structure" },
    // contour du secteur 7
    secteur: [[520, 70], [960, 70], [980, 300], [900, 420], [610, 430], [500, 300]],
  },

  majs: [
    { date: "2079-12-03T21:32:00Z", auteur: "Télémétrie", source: "telemetrie", pos: { x: 140, y: 520 },
      texte: "Sortie du sas. Laurent et Wong en surface, combinaisons nominales." },
    { date: "2079-12-03T21:47:00Z", auteur: "CCA", source: "cca", pos: { x: 300, y: 462 },
      texte: "Feu vert du Centre de Contrôle : cap sur le secteur 7, vallée d'Aurelia." },
    { date: "2079-12-03T22:01:00Z", auteur: "Lt. A. Laurent", source: "transmission", pos: { x: 545, y: 335 },
      texte: "CCA, Laurent et Wong en approche du secteur 7. Visibilité correcte. Sol stable." },
    { date: "2079-12-03T22:04:00Z", auteur: "Lt. A. Laurent", source: "transmission", pos: { x: 690, y: 262 },
      texte: "On aperçoit… attendez… il y a quelque chose qui reflète la lumière à 200 mètres. Ce n'est pas rocheux. On continue." },
    { date: "2079-12-03T22:12:00Z", auteur: "Lt. A. Laurent", source: "transmission", pos: { x: 768, y: 218 },
      texte: "C'est une formation cristalline. Jamais vu ça. Elle est translucide, haute d'environ 3 mètres, et elle pulse. Faiblement, mais de manière régulière." },
    { date: "2079-12-03T22:26:00Z", auteur: "Télémétrie", source: "telemetrie", pos: { x: 774, y: 224 },
      texte: "Premières mesures transmises : hauteur 3,2 m, émission lumineuse selon un cycle de 47 secondes, champ électromagnétique faible mais mesurable." },
  ],

  donnees: [
    { label: "Hauteur de la structure", valeur: "3,2 m" },
    { label: "Cycle lumineux", valeur: "47 s", cycle: 47 },
    { label: "Champ électromagnétique", valeur: "Faible, mesurable" },
    { label: "Signal du secteur 7", valeur: "Source localisée" },
  ],

  images: [
    { src: null, legende: "Approche de la structure, caméra de casque de Laurent" },
    { src: null, legende: "Vue rapprochée de la surface cristalline" },
    { src: null, legende: "Relevé lumineux sur un cycle complet" },
  ],
};

(() => {
  const map = document.querySelector("[data-map]");
  if (!map) return;

  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const q = new URLSearchParams(location.search).get("statut");
  const statut = q === "terminee" || q === "en-cours" ? q : EVA.statut;
  const done = statut === "terminee";
  root.dataset.eva = statut;

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const fTime = (iso) => { const d = new Date(iso); return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`; };
  const fDur = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`; };
  const $ = (sel) => document.querySelector(sel);
  const T = (k) => document.querySelector(`[data-t="${k}"]`);
  const M_PER_UNIT = 2;

  const majs = [...EVA.majs].sort((a, b) => new Date(a.date) - new Date(b.date));
  const last = majs[majs.length - 1];
  const pts = majs.map((m) => m.pos);
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  /* ---------- statut + télémétrie ---------- */
  $("[data-eva-label]").textContent = done ? "EVA terminée" : "EVA en cours";
  $("[data-eva-id]").textContent = `[ ${EVA.id} ] ${done ? "Compte rendu" : "Suivi en direct"}`;
  T("debut").textContent = fTime(EVA.debut) + " UTC";
  T("duree-label").textContent = done ? "Durée totale" : "Durée écoulée";
  T("equipe").innerHTML = EVA.equipe.map((p) => done
    ? `<span><b>${esc(p.court)}</b> à bord</span>`
    : `<span><b>${esc(p.court)}</b> O₂ ${p.o2}&nbsp;% · <span data-fc>${p.fc}</span>&nbsp;bpm</span>`).join("");
  if (!done && !reduce) setInterval(() => {
    document.querySelectorAll("[data-fc]").forEach((el, i) => { el.textContent = EVA.equipe[i].fc + Math.round((Math.random() - 0.5) * 6); });
  }, 2000);
  const parcouru = pts.slice(1).reduce((s, p, i) => s + dist(p, pts[i]), 0) * M_PER_UNIT;
  T("parcouru").textContent = Math.round(parcouru / 10) * 10;
  T("retour").textContent = Math.round(dist(last.pos, EVA.carte.depart) * M_PER_UNIT / 10) * 10;

  // horloge de scénario : on repart de la dernière mise à jour et on avance en temps réel
  const t0 = performance.now();
  const lastMs = new Date(last.date).getTime();
  const tickDur = () => {
    const end = done ? new Date(EVA.fin || last.date).getTime() : lastMs + (performance.now() - t0);
    T("duree").textContent = fDur(end - new Date(EVA.debut).getTime());
  };
  tickDur();
  if (!done) setInterval(tickDur, 1000);

  /* ---------- carte ---------- */
  const NS = "http://www.w3.org/2000/svg";
  const W = 1000, H = 640;
  let svg = "";

  // grille + repères
  for (let x = 100; x < W; x += 100) svg += `<line class="m-grid" x1="${x}" y1="0" x2="${x}" y2="${H}"/>`;
  for (let y = 100; y < H; y += 100) svg += `<line class="m-grid" x1="0" y1="${y}" x2="${W}" y2="${y}"/>`;
  "ABCDEFGHIJ".split("").forEach((l, i) => { svg += `<text class="m-coord" x="${i * 100 + 8}" y="18">${l}</text>`; });
  for (let i = 1; i <= 6; i++) svg += `<text class="m-coord" x="6" y="${(i - 1) * 100 + 40}">${i}</text>`;

  // vallée d'Aurelia
  svg += `<path class="m-valley" d="M-20 610 C 180 560, 300 470, 460 380 S 760 200, 1020 150"/>`;
  svg += `<path id="valley-line" fill="none" d="M250 575 C 340 525, 400 490, 500 432"/><text class="m-valley-label"><textPath href="#valley-line">Vallée d'Aurelia</textPath></text>`;

  // courbes de niveau, générées à partir de quelques reliefs
  const hills = [[260, 230, 120, 1.3], [880, 520, 150, 2.1], [600, 560, 90, 4.2], [420, 120, 80, 5.7], [930, 210, 70, 3.3], [90, 330, 85, 6.1]];
  hills.forEach(([cx, cy, r0, seed]) => {
    for (let k = 1; k <= 4; k++) {
      const r = r0 * (k / 4);
      let d = "";
      for (let a = 0; a <= 64; a++) {
        const t = (a / 64) * Math.PI * 2;
        const rr = r * (1 + 0.16 * Math.sin(3 * t + seed) + 0.07 * Math.sin(7 * t + seed * 2));
        d += `${a ? "L" : "M"}${(cx + Math.cos(t) * rr * 1.25).toFixed(1)} ${(cy + Math.sin(t) * rr).toFixed(1)}`;
      }
      svg += `<path class="m-contour" d="${d}Z"/>`;
    }
  });

  // secteur 7
  const sec = EVA.carte.secteur;
  svg += `<polygon class="m-sector" points="${sec.map((p) => p.join(",")).join(" ")}"/>`;
  svg += `<text class="m-sector-label" x="${sec[0][0] + 14}" y="${sec[0][1] + 26}">Secteur 7</text>`;

  // parcours
  const path = pts.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ");
  svg += `<path class="m-path-bg" d="${path}"/><path class="m-path" d="${path}"/>`;

  // départ
  const dep = EVA.carte.depart;
  svg += `<g class="m-start" transform="translate(${dep.x} ${dep.y})"><rect x="-7" y="-7" width="14" height="14"/><text x="14" y="22">${esc(dep.label)}</text></g>`;

  // structure (pulsation au rythme du cycle mesuré)
  const c = EVA.carte.cible;
  svg += `<g class="m-target" transform="translate(${c.x} ${c.y})"><circle class="m-target__glow" r="34"/><path d="M0 -12 L9 0 L0 12 L-9 0 Z"/><text x="16" y="-14">${esc(c.label)}</text></g>`;

  // points du parcours
  majs.forEach((m, i) => {
    svg += `<g class="m-wp" data-i="${i}" transform="translate(${m.pos.x} ${m.pos.y})" tabindex="0" role="button" aria-label="Position à ${fTime(m.date)}"><circle r="5"/><text x="0" y="-12">${fTime(m.date)}</text></g>`;
  });

  // position actuelle
  svg += `<g class="m-crew" transform="translate(${last.pos.x} ${last.pos.y})"><circle class="m-crew__ring" r="10"/><circle class="m-crew__ring m-crew__ring--2" r="10"/><circle class="m-crew__dot" r="7"/><text x="-14" y="30" text-anchor="end">${done ? "Retour à bord" : EVA.equipe.map((p) => esc(p.court)).join(" · ")}</text></g>`;

  // échelle + nord
  svg += `<g class="m-scale" transform="translate(${W - 190} ${H - 34})"><line x1="0" y1="0" x2="100" y2="0"/><line x1="0" y1="-5" x2="0" y2="5"/><line x1="100" y1="-5" x2="100" y2="5"/><text x="50" y="-10" text-anchor="middle">200 m</text></g>`;
  svg += `<g class="m-north" transform="translate(${W - 40} ${H - 46})"><path d="M0 -16 L7 6 L0 1 L-7 6 Z"/><text y="22" text-anchor="middle">N</text></g>`;

  map.innerHTML = svg;

  // tracé qui se dessine à l'arrivée
  const line = map.querySelector(".m-path");
  if (!reduce) {
    const len = line.getTotalLength();
    line.style.strokeDasharray = len;
    line.style.strokeDashoffset = len;
    requestAnimationFrame(() => { line.style.transition = "stroke-dashoffset 2.4s cubic-bezier(0.22, 1, 0.36, 1)"; line.style.strokeDashoffset = 0; });
  }

  /* ---------- fil horodaté ---------- */
  const TAG = { transmission: "Transmission", telemetrie: "Télémétrie", cca: "CCA" };
  const feed = $("[data-feed]");
  const items = [...majs].reverse();
  feed.innerHTML = items.map((m, k) => {
    const i = majs.length - 1 - k;
    return `
      <li class="post post--${esc(m.source)}${k === 0 ? " is-last" : ""}" data-i="${i}">
        <button class="post__btn" type="button" aria-label="Voir la position à ${fTime(m.date)} sur la carte">
          <time class="post__time mono" datetime="${esc(m.date)}">${fTime(m.date)}</time>
          <span class="post__body">
            <span class="post__meta mono">${esc(m.auteur)}${TAG[m.source] && TAG[m.source] !== m.auteur ? ` <span class="post__tag">${TAG[m.source]}</span>` : ""}</span>
            <span class="post__txt">${m.source === "transmission" ? "« " + esc(m.texte) + " »" : esc(m.texte)}</span>
          </span>
        </button>
      </li>`;
  }).join("");

  const mapTime = $("[data-map-time]");
  const focus = (i) => {
    map.querySelectorAll(".m-wp").forEach((g) => g.classList.toggle("is-focus", +g.dataset.i === i));
    feed.querySelectorAll(".post").forEach((p) => p.classList.toggle("is-focus", +p.dataset.i === i));
    mapTime.textContent = fTime(majs[i].date) + " UTC";
  };
  mapTime.textContent = fTime(last.date) + " UTC";
  feed.addEventListener("click", (e) => { const li = e.target.closest(".post"); if (li) focus(+li.dataset.i); });
  map.querySelectorAll(".m-wp").forEach((g) => {
    const go = () => {
      focus(+g.dataset.i);
      const li = feed.querySelector(`.post[data-i="${g.dataset.i}"]`);
      li.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
    };
    g.addEventListener("click", go);
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });

  /* ---------- images et données ---------- */
  const datas = $("[data-datas]");
  datas.innerHTML = EVA.donnees.map((d) => `
    <div class="data${d.cycle ? " data--cycle" : ""}">
      <dt class="mono">${esc(d.label)}</dt>
      <dd>${esc(d.valeur)}</dd>
      ${d.cycle ? `<p class="data__cycle mono"><span class="data__bar"><i></i></span>Prochaine pulsation dans <b data-cycle>${d.cycle}</b>&nbsp;s</p>` : ""}
    </div>`).join("");

  $("[data-frames]").innerHTML = EVA.images.map((im, i) => `
    <li class="frame">
      <div class="frame__img">${im.src
        ? `<img src="${esc(im.src)}" alt="${esc(im.legende)}" loading="lazy" decoding="async">`
        : `<span class="frame__wait mono"><i aria-hidden="true"></i>Image en cours de réception</span>`}</div>
      <p class="frame__cap mono"><span>${pad(i + 1)}</span>${esc(im.legende)}</p>
    </li>`).join("");

  // cycle de 47 s : compte à rebours + éclat de la structure sur la carte
  const cyc = EVA.donnees.find((d) => d.cycle);
  if (cyc) {
    const out = $("[data-cycle]");
    const bar = $(".data__bar i");
    const glow = map.querySelector(".m-target");
    const C = cyc.cycle * 1000;
    let prev = 0;
    const loop = () => {
      const t = (performance.now() - t0) % C;
      out.textContent = Math.ceil((C - t) / 1000);
      bar.style.transform = `scaleX(${t / C})`;
      if (t < prev) { glow.classList.remove("is-flash"); void glow.getBBox(); glow.classList.add("is-flash"); }
      prev = t;
    };
    loop();
    setInterval(loop, reduce ? 1000 : 250);
  }
})();
