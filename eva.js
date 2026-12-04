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

  // points d'intérêt de la carte : type "observation" | "prelevement" | "image" | "mesure"
  poi: [
    { type: "observation", date: "2079-12-03T21:41:00Z", pos: { x: 212, y: 462 }, titre: "Strates rocheuses",
      texte: "Formations rocheuses stratifiées, déjà repérées lors du premier survol de la zone Alpha. Laurent les photographie au passage." },
    { type: "prelevement", date: "2079-12-03T21:53:00Z", pos: { x: 398, y: 384 }, titre: "Échantillon de sol S-01",
      texte: "Wong prélève un échantillon de sol dans le lit de la vallée d'Aurelia, pour analyse à bord." },
    { type: "observation", date: "2079-12-03T22:04:00Z", pos: { x: 662, y: 236 }, titre: "Reflet à 200 mètres",
      texte: "Un reflet inhabituel est repéré à environ 200 mètres. « Ce n'est pas rocheux. On continue. »" },
    { type: "image", date: "2079-12-03T22:14:00Z", pos: { x: 742, y: 172 }, titre: "Premières images de la structure", lien: "#media-title",
      texte: "Caméras de casque orientées vers la formation : translucide, haute d'environ 3 mètres, elle pulse faiblement et régulièrement." },
    { type: "prelevement", date: "2079-12-03T22:20:00Z", pos: { x: 808, y: 262 }, titre: "Régolithe, pied de la structure",
      texte: "Échantillon de régolithe prélevé à distance de sécurité, sans contact avec la structure." },
    { type: "mesure", date: "2079-12-03T22:26:00Z", pos: { x: 836, y: 214 }, titre: "Relevé électromagnétique",
      texte: "Hauteur 3,2 m, cycle lumineux de 47 secondes, champ électromagnétique faible mais mesurable. La source du signal du secteur 7 est localisée ici." },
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

  // parcours : tracé complet (en pointillé) + tracé parcouru, mis à jour selon l'heure affichée
  const path = pts.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ");
  svg += `<path class="m-path-bg" d="${path}"/><path class="m-path-ghost" d="${path}"/><path class="m-path" d="${path}"/>`;

  // départ
  const dep = EVA.carte.depart;
  svg += `<g class="m-start" transform="translate(${dep.x} ${dep.y})"><rect x="-7" y="-7" width="14" height="14"/><text x="-7" y="30">${esc(dep.label)}</text></g>`;

  // structure (pulsation au rythme du cycle mesuré)
  const c = EVA.carte.cible;
  svg += `<g class="m-target" transform="translate(${c.x} ${c.y})"><circle class="m-target__glow" r="34"/><path d="M0 -12 L9 0 L0 12 L-9 0 Z"/><text x="0" y="-42" text-anchor="middle">${esc(c.label)}</text></g>`;

  // étapes horodatées, numérotées
  majs.forEach((m, i) => {
    svg += `<g class="m-wp" data-i="${i}" transform="translate(${m.pos.x} ${m.pos.y})" tabindex="0" role="button" aria-label="Étape ${i + 1}, ${fTime(m.date)}"><circle r="10"/><text class="m-wp__n" y="4">${i + 1}</text><text class="m-wp__t" x="0" y="${i % 2 ? 26 : -16}">${fTime(m.date)}</text></g>`;
  });

  // points d'intérêt
  const POI = {
    observation: { label: "Observation", glyph: '<circle r="4.5"/><circle r="1.6" class="fill"/>' },
    prelevement: { label: "Prélèvement", glyph: '<path d="M0 -5 L5 4 L-5 4 Z"/>' },
    image: { label: "Image", glyph: '<rect x="-5" y="-3.5" width="10" height="7"/><circle r="1.8"/>' },
    mesure: { label: "Mesure", glyph: '<path d="M-6 0 L-3 0 L-1.5 -4 L1.5 4 L3 0 L6 0"/>' },
  };
  const pois = [...(EVA.poi || [])].sort((a, b) => new Date(a.date) - new Date(b.date));
  pois.forEach((p, i) => {
    svg += `<g class="m-poi m-poi--${p.type}" data-p="${i}" data-type="${p.type}" transform="translate(${p.pos.x} ${p.pos.y})" tabindex="0" role="button" aria-label="${POI[p.type].label} : ${esc(p.titre)}, ${fTime(p.date)}"><rect class="m-poi__bg" x="-11" y="-11" width="22" height="22" rx="3"/><g class="m-poi__glyph">${POI[p.type].glyph}</g></g>`;
  });

  // position des astronautes
  svg += `<g class="m-crew"><circle class="m-crew__ring" r="10"/><circle class="m-crew__ring m-crew__ring--2" r="10"/><circle class="m-crew__dot" r="7"/><text class="m-crew__label" x="-16" y="5" text-anchor="end">${done ? "Retour à bord" : EVA.equipe.map((p) => esc(p.court)).join(" · ")}</text></g>`;

  // échelle + nord
  svg += `<g class="m-scale" transform="translate(${W - 190} ${H - 34})"><line x1="0" y1="0" x2="100" y2="0"/><line x1="0" y1="-5" x2="0" y2="5"/><line x1="100" y1="-5" x2="100" y2="5"/><text x="50" y="-10" text-anchor="middle">200 m</text></g>`;
  svg += `<g class="m-north" transform="translate(${W - 40} ${H - 46})"><path d="M0 -16 L7 6 L0 1 L-7 6 Z"/><text y="22" text-anchor="middle">N</text></g>`;

  map.innerHTML = svg;

  /* ---------- fil horodaté ---------- */
  const TAG = { transmission: "Transmission", telemetrie: "Télémétrie", cca: "CCA" };
  const feed = $("[data-feed]");
  const items = [...majs].reverse();
  feed.innerHTML = items.map((m, k) => {
    const i = majs.length - 1 - k;
    return `
      <li class="post post--${esc(m.source)}${k === 0 ? " is-last" : ""}" data-i="${i}">
        <button class="post__btn" type="button" aria-label="Voir l'étape ${i + 1}, ${fTime(m.date)}, sur la carte">
          <time class="post__time mono" datetime="${esc(m.date)}">${fTime(m.date)}</time>
          <span class="post__body">
            <span class="post__meta mono"><span class="post__n">${i + 1}</span>${esc(m.auteur)}${TAG[m.source] && TAG[m.source] !== m.auteur ? ` <span class="post__tag">${TAG[m.source]}</span>` : ""}</span>
            <span class="post__txt">${m.source === "transmission" ? "« " + esc(m.texte) + " »" : esc(m.texte)}</span>
          </span>
        </button>
      </li>`;
  }).join("");

  /* ---------- carte interactive : temps, relecture, points d'intérêt, zoom ---------- */
  const line = map.querySelector(".m-path");
  const crew = map.querySelector(".m-crew");
  const mapTime = $("[data-map-time]");
  const range = $("[data-replay-range]");
  const playBtn = $("[data-replay-play]");
  const liveBtn = $("[data-replay-live]");
  const out = $("[data-replay-time]");
  const panel = $("[data-poi-panel]");

  const tms = majs.map((m) => new Date(m.date).getTime());
  const tStart = new Date(EVA.debut).getTime(), tEnd = tms[tms.length - 1];
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + dist(pts[i], pts[i - 1]));
  const total = line.getTotalLength();
  line.style.strokeDasharray = total;

  const stateAt = (t) => {
    let i = 0;
    while (i < tms.length - 1 && t >= tms[i + 1]) i++;
    if (i >= tms.length - 1 || t <= tms[0]) {
      const k = t <= tms[0] ? 0 : tms.length - 1;
      return { pos: pts[k], len: cum[k] };
    }
    const f = (t - tms[i]) / (tms[i + 1] - tms[i]);
    const a = pts[i], b = pts[i + 1];
    return { pos: { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f }, len: cum[i] + (cum[i + 1] - cum[i]) * f };
  };

  let now = tEnd;
  const render = (t) => {
    now = Math.min(Math.max(t, tStart), tEnd);
    const st = stateAt(now);
    crew.setAttribute("transform", `translate(${st.pos.x.toFixed(1)} ${st.pos.y.toFixed(1)})`);
    line.style.strokeDashoffset = total - st.len;
    map.querySelectorAll(".m-wp").forEach((g) => g.classList.toggle("is-future", tms[+g.dataset.i] > now));
    map.querySelectorAll(".m-poi").forEach((g) => g.classList.toggle("is-future", new Date(pois[+g.dataset.p].date).getTime() > now));
    const live = now >= tEnd;
    map.closest(".map").classList.toggle("is-replay", !live);
    const d = new Date(now);
    const label = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
    out.textContent = label + " UTC";
    mapTime.textContent = label + " UTC";
    range.value = Math.round(((now - tStart) / (tEnd - tStart)) * 1000);
    range.setAttribute("aria-valuetext", label + " UTC");
    liveBtn.disabled = live;
  };

  // relecture
  const REPLAY_MS = 14000;
  let playing = false, raf = 0, lastTs = 0;
  const step = (ts) => {
    if (!playing) return;
    const dt = lastTs ? ts - lastTs : 0;
    lastTs = ts;
    render(now + dt * ((tEnd - tStart) / REPLAY_MS));
    if (now >= tEnd) return stop();
    raf = requestAnimationFrame(step);
  };
  const play = () => {
    if (now >= tEnd) render(tStart);
    playing = true; lastTs = 0;
    playBtn.setAttribute("aria-pressed", "true");
    playBtn.querySelector("span").textContent = "Pause";
    raf = requestAnimationFrame(step);
  };
  const stop = () => {
    playing = false; cancelAnimationFrame(raf);
    playBtn.setAttribute("aria-pressed", "false");
    playBtn.querySelector("span").textContent = now >= tEnd ? "Rejouer le parcours" : "Reprendre";
  };
  playBtn.addEventListener("click", () => (playing ? stop() : play()));
  liveBtn.addEventListener("click", () => { stop(); render(tEnd); stop(); });
  range.addEventListener("input", () => { stop(); render(tStart + (range.value / 1000) * (tEnd - tStart)); });

  // arrivée : le parcours se dessine jusqu'à la position actuelle
  if (reduce) render(tEnd);
  else {
    render(tStart);
    let a0 = 0;
    const intro = (ts) => {
      a0 = a0 || ts;
      const k = Math.min((ts - a0) / 2200, 1), e = 1 - Math.pow(1 - k, 3);
      render(tStart + e * (tEnd - tStart));
      if (k < 1 && !playing) requestAnimationFrame(intro);
    };
    requestAnimationFrame(intro);
  }

  // étapes <-> fil
  const focus = (i) => {
    map.querySelectorAll(".m-wp").forEach((g) => g.classList.toggle("is-focus", +g.dataset.i === i));
    feed.querySelectorAll(".post").forEach((p) => p.classList.toggle("is-focus", +p.dataset.i === i));
  };
  feed.addEventListener("click", (e) => { const li = e.target.closest(".post"); if (li) { focus(+li.dataset.i); closePanel(); } });
  const activate = (g, fn) => {
    g.addEventListener("click", fn);
    g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); } });
  };
  map.querySelectorAll(".m-wp").forEach((g) => activate(g, () => {
    focus(+g.dataset.i);
    closePanel();
    feed.querySelector(`.post[data-i="${g.dataset.i}"]`).scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  }));

  // fiche d'un point d'intérêt
  let openPoi = null;
  const closePanel = () => {
    panel.hidden = true;
    map.querySelectorAll(".m-poi").forEach((g) => g.classList.remove("is-open"));
    if (openPoi) { openPoi = null; }
  };
  map.querySelectorAll(".m-poi").forEach((g) => activate(g, () => {
    const p = pois[+g.dataset.p];
    if (openPoi === g) return closePanel();
    closePanel();
    openPoi = g;
    g.classList.add("is-open");
    panel.className = `map__panel map__panel--${p.type}`;
    panel.innerHTML = `
      <p class="map__panel-head mono"><span class="map__chip">${POI[p.type].label}</span><time datetime="${esc(p.date)}">${fTime(p.date)} UTC</time></p>
      <h3 class="map__panel-title">${esc(p.titre)}</h3>
      <p class="map__panel-txt">${esc(p.texte)}</p>
      ${p.lien ? `<a class="map__panel-link mono" href="${esc(p.lien)}">Voir les images et données →</a>` : ""}
      <button class="map__panel-close mono" type="button" aria-label="Fermer la fiche">✕</button>`;
    panel.hidden = false;
    panel.querySelector(".map__panel-close").addEventListener("click", () => { closePanel(); g.focus(); });
  }));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) closePanel(); });

  // filtres par type
  document.querySelectorAll("[data-poi-filter]").forEach((b) => b.addEventListener("click", () => {
    const on = b.getAttribute("aria-pressed") !== "true";
    b.setAttribute("aria-pressed", String(on));
    map.querySelectorAll(`.m-poi[data-type="${b.dataset.poiFilter}"]`).forEach((g) => g.classList.toggle("is-hidden", !on));
    if (openPoi && !on && openPoi.dataset.type === b.dataset.poiFilter) closePanel();
  }));

  // zoom et déplacement (viewBox)
  const vb = { x: 0, y: 0, w: W, h: H };
  const setVB = () => {
    vb.w = Math.min(Math.max(vb.w, W / 4), W); vb.h = vb.w * H / W;
    vb.x = Math.min(Math.max(vb.x, 0), W - vb.w); vb.y = Math.min(Math.max(vb.y, 0), H - vb.h);
    map.setAttribute("viewBox", `${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${vb.w.toFixed(1)} ${vb.h.toFixed(1)}`);
    map.classList.toggle("is-zoomed", vb.w < W);
    zoomOut.disabled = vb.w >= W; zoomIn.disabled = vb.w <= W / 4;
  };
  const zoom = (k, cx = vb.x + vb.w / 2, cy = vb.y + vb.h / 2) => {
    const nw = Math.min(Math.max(vb.w * k, W / 4), W);
    vb.x = cx - (cx - vb.x) * (nw / vb.w); vb.y = cy - (cy - vb.y) * (nw / vb.w); vb.w = nw;
    setVB();
  };
  const zoomIn = $("[data-zoom='in']"), zoomOut = $("[data-zoom='out']");
  zoomIn.addEventListener("click", () => zoom(0.6));
  zoomOut.addEventListener("click", () => zoom(1 / 0.6));
  $("[data-zoom='crew']").addEventListener("click", () => {
    const st = stateAt(now);
    vb.w = W / 2.5; vb.h = vb.w * H / W; vb.x = st.pos.x - vb.w / 2; vb.y = st.pos.y - vb.h / 2; setVB();
  });
  $("[data-zoom='reset']").addEventListener("click", () => { vb.x = 0; vb.y = 0; vb.w = W; setVB(); });
  setVB();

  let drag = null;
  map.addEventListener("pointerdown", (e) => {
    if (vb.w >= W || e.target.closest(".m-poi, .m-wp")) return;
    drag = { x: e.clientX, y: e.clientY, vx: vb.x, vy: vb.y, k: vb.w / map.getBoundingClientRect().width };
    map.setPointerCapture(e.pointerId);
    map.classList.add("is-dragging");
  });
  map.addEventListener("pointermove", (e) => {
    if (!drag) return;
    vb.x = drag.vx - (e.clientX - drag.x) * drag.k; vb.y = drag.vy - (e.clientY - drag.y) * drag.k; setVB();
  });
  const endDrag = () => { drag = null; map.classList.remove("is-dragging"); };
  map.addEventListener("pointerup", endDrag);
  map.addEventListener("pointercancel", endDrag);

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
