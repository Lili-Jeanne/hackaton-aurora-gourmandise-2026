/*
  Tableau de bord de la mission (EVT12-A)

  Chiffres et chronologie à mettre à jour ici. La carte du secteur 7 reprend les données de eva.js,
  les rumeurs démenties celles de factcheck.js, l'équipage data/equipage.json.

  Ajouter un événement : copier une ligne dans `chrono` (tri automatique). type :
  "decouverte" | "information" | "alerte" | "mystere" | "eva" | "crise" | "emotion"

  Dates en UTC, format ISO. Calendrier : 2079 dans le récit = 2026 dans la réalité (même jour, même heure).
  Vocabulaire (protocole NOVA) : jamais « vie », « extraterrestre », « alien », « organisme », « créature ».
*/
const DASHBOARD = {
  debutOrbite: "2079-12-03T09:45:00Z", // première transmission depuis l'orbite (survol de la zone Alpha)
  dureeMission: 48,                    // heures couvertes par la cellule de communication

  // cycle de pulsation de la structure : il change à chaque nouvelle mesure
  cycles: [
    { depuis: "2079-12-04T00:01:00Z", periode: 47 },
    { depuis: "2079-12-04T10:31:00Z", periode: 4.7 },
  ],

  chrono: [
    { date: "2079-12-03T09:45:00Z", type: "decouverte", titre: "Premier survol de la zone Alpha", texte: "Survol à basse altitude de la vallée d'Aurelia : formations rocheuses stratifiées.", lien: "index.html#images" },
    { date: "2079-12-03T11:01:00Z", type: "information", titre: "Incident capteur, module 3", texte: "Défaillance d'un capteur thermique. Impact négligeable, réparé dans l'après-midi.", lien: "index.html#journal" },
    { date: "2079-12-03T13:01:00Z", type: "emotion", titre: "Message d'un membre d'équipage à sa famille", texte: "Deux ans après son départ, un message personnel touche le public." },
    { date: "2079-12-03T15:01:00Z", type: "alerte", titre: "Tempête solaire de classe M4", texte: "Débit des communications réduit à 10 %. Protocole COM-DEGRAD activé." },
    { date: "2079-12-03T16:31:00Z", type: "information", titre: "Rapport de fin de journée", texte: "Tempête en décroissance, capteur réparé. Première EVA prévue le soir même." },
    { date: "2079-12-03T18:31:00Z", type: "mystere", titre: "Signal électromagnétique anormal", texte: "Source : secteur 7. Durée 3 min 42 s, fréquence non répertoriée.", lien: "index.html#veille" },
    { date: "2079-12-03T19:46:00Z", type: "mystere", titre: "EVA d'investigation demandée", texte: "Le Dr. Patel demande une sortie vers la source du signal. La commandante évalue les risques." },
    { date: "2079-12-03T21:32:00Z", type: "eva", titre: "EVA-01 : Laurent et Wong en surface", texte: "Départ du site Delta vers le secteur 7.", lien: "eva.html" },
    { date: "2079-12-03T22:12:00Z", type: "eva", titre: "Une formation cristalline", texte: "Translucide, haute d'environ 3 mètres, elle pulse de manière régulière.", lien: "eva.html" },
    { date: "2079-12-04T00:01:00Z", type: "decouverte", titre: "Découverte confirmée · protocole NOVA", texte: "Structure de 3,2 m, cycle de 47 s, champ électromagnétique faible mais mesurable.", lien: "index.html#decouverte" },
    { date: "2079-12-04T02:01:00Z", type: "crise", titre: "Rumeur #AuroraAlien", texte: "Une rumeur complotiste devient tendance mondiale. La commandante Ripley appelle à rester factuel.", lien: "fact-checking.html" },
    { date: "2079-12-04T03:31:00Z", type: "crise", titre: "Crise médiatique, vidéo truquée", texte: "Rumeur reprise par 4 chaînes TV, vidéo truquée, appels au standard +2000 %.", lien: "crise.html" },
    { date: "2079-12-04T03:50:00Z", type: "information", titre: "Démenti officiel du CCA", texte: "Démenti point par point et ouverture du centre de crise.", lien: "crise.html#dementi" },
    { date: "2079-12-04T05:31:00Z", type: "information", titre: "Accalmie", texte: "Les familles de l'équipage ont été rassurées.", lien: "crise.html#statut" },
    { date: "2079-12-04T10:31:00Z", type: "alerte", titre: "La structure modifie son cycle", texte: "Pulsation toutes les 4,7 s au lieu de 47 s, champ électromagnétique dix fois plus intense. Une séquence répétée est repérée, analyse en cours.", lien: "decodeur.html" },
  ],
};

(() => {
  const root = document.querySelector("[data-dash]");
  if (!root) return;

  const $ = (s) => root.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const fTime = (iso) => { const d = new Date(iso); return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`; };
  const fDay = (iso) => { const d = new Date(iso); return `${pad(d.getUTCDate())}.${pad(d.getUTCMonth() + 1)}`; };
  const nf = (n) => Math.floor(n).toLocaleString("fr-FR");
  const OFFSET = 53; // années entre le récit et la réalité
  const real = (iso) => { const d = new Date(iso); d.setUTCFullYear(d.getUTCFullYear() - OFFSET); return d.getTime(); };
  const sec = (iso) => (Date.now() - real(iso)) / 1000;

  // ---------- chiffres dynamiques ----------
  const cycles = [...DASHBOARD.cycles].sort((a, b) => new Date(a.depuis) - new Date(b.depuis));
  const pulses = () => cycles.reduce((n, c, i) => {
    const start = sec(c.depuis), end = i + 1 < cycles.length ? sec(cycles[i + 1].depuis) : 0;
    return start > 0 ? n + Math.max(0, (start - Math.max(end, 0)) / c.periode) : n;
  }, 0);
  const current = () => [...cycles].reverse().find((c) => sec(c.depuis) >= 0) || cycles[0];
  const dur = (s) => { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 3600)} h ${pad(Math.floor(s / 60) % 60)} min`; };

  function tick() {
    const t = sec(DASHBOARD.debutOrbite);
    $("[data-k-orbit]").textContent = dur(t);
    const pct = Math.min(100, (t / 3600 / DASHBOARD.dureeMission) * 100);
    $("[data-k-orbit-bar]").style.width = `${pct}%`;
    $("[data-k-orbit-pct]").textContent = `${Math.floor(Math.min(t / 3600, DASHBOARD.dureeMission))} / ${DASHBOARD.dureeMission} h`;
    $("[data-k-pulses]").textContent = nf(pulses());
    const c = current();
    $("[data-k-cycle]").textContent = String(c.periode).replace(".", ",");
    $("[data-k-disco]").textContent = dur(sec("2079-12-04T00:01:00Z"));
    const now = new Date();
    $("[data-dash-clock]").textContent = `${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())}:${pad(now.getUTCSeconds())}`;
  }

  // rumeurs démenties (factcheck.js) et équipage (data/equipage.json)
  if (typeof FACTCHECK !== "undefined") $("[data-k-rumeurs]").textContent = FACTCHECK.rumeurs.filter((r) => r.verdict !== "vrai").length;
  fetch(`data/equipage.json?t=${Date.now()}`, { cache: "no-store" }).then((r) => r.json()).then((d) => {
    const m = d.membres || [];
    $("[data-k-crew]").textContent = `${m.filter((x) => x.statut !== "attente").length} / ${m.length}`;
  }).catch(() => {});

  // ---------- chronologie filtrable ----------
  const TYPES = { decouverte: "Découverte", eva: "EVA", mystere: "Signal", alerte: "Alerte", crise: "Crise", information: "Information", emotion: "Émotion" };
  const chrono = [...DASHBOARD.chrono].sort((a, b) => new Date(a.date) - new Date(b.date));
  const list = $("[data-chrono]");
  list.innerHTML = chrono.map((e) => `
    <li class="db-ev db-ev--${esc(e.type)}" data-type="${esc(e.type)}">
      <p class="db-ev__when mono"><time datetime="${esc(e.date)}"><span>${fDay(e.date)}</span> ${fTime(e.date)}</time></p>
      <div class="db-ev__body">
        <p class="db-ev__type mono">${TYPES[e.type] || ""}</p>
        <h3 class="db-ev__title">${e.lien ? `<a href="${esc(e.lien)}">${esc(e.titre)}</a>` : esc(e.titre)}</h3>
        <p class="db-ev__txt">${esc(e.texte)}</p>
      </div>
    </li>`).join("");
  const filters = $("[data-chrono-filters]");
  const used = Object.keys(TYPES).filter((k) => chrono.some((e) => e.type === k));
  filters.innerHTML = `<button type="button" data-f="all" aria-pressed="true">Tout <b>${chrono.length}</b></button>` +
    used.map((k) => `<button class="f-${k}" type="button" data-f="${k}" aria-pressed="false">${TYPES[k]} <b>${chrono.filter((e) => e.type === k).length}</b></button>`).join("");
  const status = $("[data-chrono-status]");
  filters.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    filters.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    let n = 0;
    list.querySelectorAll(".db-ev").forEach((li) => { const show = b.dataset.f === "all" || li.dataset.type === b.dataset.f; li.hidden = !show; n += show; });
    status.textContent = `${n} événement${n > 1 ? "s" : ""} affiché${n > 1 ? "s" : ""}`;
  });

  // activité : événements par tranche de 3 heures (barres)
  const t0 = new Date(chrono[0].date); t0.setUTCMinutes(0, 0, 0); t0.setUTCHours(Math.floor(t0.getUTCHours() / 3) * 3);
  const slots = [];
  for (let t = t0.getTime(); t <= new Date(chrono[chrono.length - 1].date).getTime(); t += 3 * 3600e3) slots.push({ t, n: chrono.filter((e) => { const x = new Date(e.date).getTime(); return x >= t && x < t + 3 * 3600e3; }).length });
  const max = Math.max(...slots.map((s) => s.n));
  $("[data-activity]").innerHTML = slots.map((s) => { const d = new Date(s.t); return `
    <li style="--h:${s.n / max}" title="${s.n} événement(s)"><span class="db-bar" aria-hidden="true"></span><b>${s.n}</b><em class="mono">${pad(d.getUTCHours())}h</em></li>`; }).join("");

  // ---------- schéma du secteur 7 (données de eva.js) ----------
  const svg = $("[data-sector]");
  if (typeof EVA !== "undefined" && svg) {
    $("[data-k-poi]").textContent = EVA.poi.length;
    $("[data-k-samples]").textContent = EVA.poi.filter((p) => p.type === "prelevement").length;
    const C = EVA.carte, majs = [...EVA.majs].sort((a, b) => new Date(a.date) - new Date(b.date));
    const POI = { observation: "Observation", prelevement: "Prélèvement", image: "Image", mesure: "Mesure" };
    const shape = (p, i) => {
      const { x, y } = p.pos;
      const s = p.type === "prelevement" ? `<rect x="${x - 8}" y="${y - 8}" width="16" height="16" transform="rotate(45 ${x} ${y})"/>`
        : p.type === "mesure" ? `<polygon points="${x},${y - 10} ${x + 9},${y + 7} ${x - 9},${y + 7}"/>`
        : p.type === "image" ? `<rect x="${x - 8}" y="${y - 8}" width="16" height="16"/>` : `<circle cx="${x}" cy="${y}" r="8"/>`;
      return `<g class="db-poi db-poi--${p.type}" tabindex="0" role="button" data-i="${i}" aria-label="${esc(POI[p.type])} à ${fTime(p.date)} : ${esc(p.titre)}">${s}<text x="${x}" y="${y + 4}" text-anchor="middle">${i + 1}</text></g>`;
    };
    let grid = "";
    for (let x = 0; x <= 1000; x += 100) grid += `<line x1="${x}" y1="0" x2="${x}" y2="640"/>`;
    for (let y = 0; y <= 640; y += 100) grid += `<line x1="0" y1="${y}" x2="1000" y2="${y}"/>`;
    svg.innerHTML = `
      <g class="db-grid">${grid}</g>
      <polygon class="db-zone" points="${C.secteur.map((p) => p.join(",")).join(" ")}"/>
      <text class="db-zone__lab" x="${C.secteur[0][0] + 14}" y="${C.secteur[0][1] + 28}">SECTEUR 7</text>
      <polyline class="db-path" points="${[C.depart, ...majs.map((m) => m.pos)].map((p) => `${p.x},${p.y}`).join(" ")}"/>
      <g class="db-start"><circle cx="${C.depart.x}" cy="${C.depart.y}" r="7"/><text x="${C.depart.x + 14}" y="${C.depart.y + 26}">${esc(C.depart.label)}</text></g>
      <g class="db-target"><circle class="db-target__halo" cx="${C.cible.x}" cy="${C.cible.y}" r="26"/><circle cx="${C.cible.x}" cy="${C.cible.y}" r="9"/><text x="${C.cible.x}" y="${C.cible.y - 36}" text-anchor="middle">STRUCTURE</text></g>
      ${EVA.poi.map(shape).join("")}
      <g class="db-scale"><line x1="40" y1="610" x2="140" y2="610"/><text x="90" y="600" text-anchor="middle">200 m</text></g>`;
    const info = $("[data-sector-info]");
    const show = (i) => {
      const p = EVA.poi[i];
      svg.querySelectorAll(".db-poi").forEach((g) => g.classList.toggle("is-on", +g.dataset.i === i));
      info.innerHTML = `<p class="mono"><span class="db-dot db-dot--${p.type}"></span>${POI[p.type]} · ${fDay(p.date)} · ${fTime(p.date)} UTC</p><h3>${i + 1}. ${esc(p.titre)}</h3><p>${esc(p.texte)}</p>`;
    };
    svg.addEventListener("click", (e) => { const g = e.target.closest(".db-poi"); if (g) show(+g.dataset.i); });
    svg.addEventListener("mouseover", (e) => { const g = e.target.closest(".db-poi"); if (g) show(+g.dataset.i); });
    svg.addEventListener("keydown", (e) => { const g = e.target.closest(".db-poi"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); show(+g.dataset.i); } });
    svg.addEventListener("focusin", (e) => { const g = e.target.closest(".db-poi"); if (g) show(+g.dataset.i); });
    $("[data-sector-list]").innerHTML = EVA.poi.map((p, i) => `<li><button type="button" data-i="${i}"><b>${i + 1}</b><span class="db-dot db-dot--${p.type}"></span>${esc(p.titre)}<em class="mono">${fTime(p.date)}</em></button></li>`).join("");
    $("[data-sector-list]").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) show(+b.dataset.i); });
    show(EVA.poi.length - 1);
  }

  tick();
  setInterval(tick, 1000);
})();
