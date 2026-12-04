/*
  Section découverte (protocole NOVA)

  Ajouter une mise à jour : copier un bloc dans `majs` (tri automatique, la plus récente en premier).
  `aVenir` : créneaux réservés aux prochains résultats (retirer une ligne quand elle est publiée).
  Ajouter un visuel : renseigner `src` (fichier dans assets/decouverte/). Sans `src`, un cadre
  « en cours de validation » s'affiche.

  Vocabulaire (protocole NOVA) : jamais « vie », « extraterrestre », « alien », « organisme », « créature ».
  Dire : phénomène naturel inexpliqué, structure d'origine inconnue, découverte scientifique majeure,
  anomalie géologique active.

  Dates en UTC, format ISO : "2079-12-04T00:01:00Z"
*/
const DECOUVERTE = {
  cycle: 47,      // secondes, premier cycle lumineux mesuré (schéma)
  cycleActuel: 4.7, // secondes, cycle en cours (compte à rebours de la structure) depuis le 04.12 · 10:31 UTC

  majs: [
    { date: "2079-12-04T10:31:00Z", texte: "Le cycle lumineux passe de 47 à 4,7 secondes et le champ électromagnétique est multiplié par dix. Une séquence répétée est repérée dans le signal : analyse en cours, aucune conclusion à ce stade." },
    { date: "2079-12-04T00:01:00Z", texte: "Découverte confirmée : la structure du secteur 7 est la source du signal détecté le 3 décembre. Activation du protocole NOVA." },
    { date: "2079-12-03T22:26:00Z", texte: "Premières mesures transmises par l'équipage : hauteur 3,2 m, cycle lumineux de 47 secondes, champ électromagnétique faible mais mesurable." },
  ],

  aVenir: ["Analyse des échantillons prélevés dans le secteur 7", "Nouvelles observations de la structure", "Point presse du Centre de Contrôle AURORA"],

  // type "image" (src), "courbe" (schéma du cycle lumineux dessiné par le site) ; sans src : cadre en attente
  visuels: [
    { type: "image", src: "assets/images/nuages.webp", legende: "La vallée d'Aurelia, zone Alpha, où se trouve le secteur 7", credit: "Lt. A. Laurent · 03.12.2079" },
    { type: "courbe", legende: "Intensité lumineuse sur un cycle de 47 secondes (schéma d'après les mesures)", credit: "Télémétrie Odyssey IV" },
    { type: "image", src: null, legende: "Représentation artistique de la structure dans son environnement", credit: "Gourmandises Studio" },
  ],
};

(() => {
  const majsEl = document.querySelector("[data-disco-majs]");
  if (!majsEl) return;

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const fDate = (iso) => { const d = new Date(iso); return `${pad(d.getUTCDate())}.${pad(d.getUTCMonth() + 1)}.${d.getUTCFullYear()}`; };
  const fTime = (iso) => { const d = new Date(iso); return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`; };

  const majs = [...DECOUVERTE.majs].sort((a, b) => new Date(b.date) - new Date(a.date));
  majsEl.innerHTML =
    DECOUVERTE.aVenir.map((t) => `
      <li class="maj maj--next">
        <p class="maj__when mono">À venir</p>
        <p class="maj__txt">${esc(t)}</p>
        <span class="maj__tag mono">En attente</span>
      </li>`).join("") +
    majs.map((m, i) => `
      <li class="maj${i === 0 ? " maj--last" : ""}">
        <p class="maj__when mono"><time datetime="${esc(m.date)}">${fDate(m.date)} · <b>${fTime(m.date)}</b></time></p>
        <p class="maj__txt">${esc(m.texte)}</p>
        ${i === 0 ? '<span class="maj__tag maj__tag--new mono">Dernière</span>' : ""}
      </li>`).join("");

  // schéma du cycle : éclat bref puis décroissance, niveau de fond faible
  const intensity = (t) => 0.12 + 0.88 * (t < 2 ? t / 2 : Math.exp(-(t - 2) / 6)) + 0.015 * Math.sin(t * 3);
  function chart() {
    const W = 400, H = 240, L = 34, R = 12, T = 18, B = 34, C = DECOUVERTE.cycle;
    const x = (t) => L + (t / C) * (W - L - R), y = (v) => T + (1 - v) * (H - T - B);
    let d = "";
    for (let t = 0; t <= C; t += 0.25) d += `${t ? "L" : "M"}${x(t).toFixed(1)} ${y(intensity(t)).toFixed(1)}`;
    const ticks = [0, 10, 20, 30, 40, C].map((t) => `<line class="ch-grid" x1="${x(t)}" y1="${T}" x2="${x(t)}" y2="${H - B}"/><text class="ch-lab" x="${x(t)}" y="${H - B + 18}" text-anchor="middle">${t} s</text>`).join("");
    return `<svg class="dchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Schéma : un éclat lumineux de 2 secondes puis une décroissance, répété toutes les ${C} secondes">
      ${ticks}
      <line class="ch-axis" x1="${L}" y1="${H - B}" x2="${W - R}" y2="${H - B}"/>
      <text class="ch-lab" x="${L - 6}" y="${y(1) + 4}" text-anchor="end">max</text>
      <text class="ch-lab" x="${L - 6}" y="${y(0.12) + 4}" text-anchor="end">fond</text>
      <path class="ch-area" d="${d}L${x(C)} ${H - B}L${x(0)} ${H - B}Z"/>
      <path class="ch-line" d="${d}"/>
      <line class="ch-now" data-chart-now x1="${x(0)}" y1="${T}" x2="${x(0)}" y2="${H - B}"/>
      <circle class="ch-dot" data-chart-dot cx="${x(0)}" cy="${y(intensity(0))}" r="4"/>
    </svg>`;
  }

  document.querySelector("[data-disco-visuals]").innerHTML = DECOUVERTE.visuels.map((v, i) => `
    <li class="dvis">
      <div class="dvis__img${v.type === "courbe" ? " dvis__img--chart" : ""}">${v.type === "courbe" ? chart()
        : v.src ? `<img src="${esc(v.src)}" alt="${esc(v.legende)}" loading="lazy" decoding="async">`
        : `<span class="frame__wait mono"><i aria-hidden="true"></i>Visuel en cours de validation</span>`}</div>
      <p class="dvis__cap mono"><span>${pad(i + 1)}</span>${esc(v.legende)}<em>${esc(v.credit)}</em></p>
    </li>`).join("");

  // cycle lumineux : compte à rebours et émission de la structure
  const stage = document.querySelector("[data-crystal]");
  const count = document.querySelector("[data-crystal-count]");
  const bar = document.querySelector("[data-crystal-bar]");
  const C = (DECOUVERTE.cycleActuel || DECOUVERTE.cycle) * 1000, CS = DECOUVERTE.cycle * 1000;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nowLine = document.querySelector("[data-chart-now]");
  const dot = document.querySelector("[data-chart-dot]");
  const t0 = performance.now() - C + 800; // première émission peu après l'arrivée
  let prev = 0;
  const tick = () => {
    const t = (performance.now() - t0) % C;
    count.textContent = C < 10000 ? ((C - t) / 1000).toFixed(1).replace(".", ",") : Math.ceil((C - t) / 1000);
    bar.style.transform = `scaleX(${t / C})`;
    if (nowLine) {
      const sec = ((performance.now() - t0) % CS) / 1000, px = 34 + (sec / DECOUVERTE.cycle) * (400 - 46);
      nowLine.setAttribute("x1", px); nowLine.setAttribute("x2", px);
      dot.setAttribute("cx", px); dot.setAttribute("cy", 18 + (1 - intensity(sec)) * (240 - 52));
    }
    if (t < prev && !reduce) { stage.classList.remove("is-emit"); void stage.offsetWidth; stage.classList.add("is-emit"); }
    prev = t;
  };
  tick();
  setInterval(tick, 250);
})();
