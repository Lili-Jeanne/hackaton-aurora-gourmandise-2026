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
  cycle: 47, // secondes, cycle lumineux mesuré

  majs: [
    { date: "2079-12-04T00:01:00Z", texte: "Découverte confirmée : la structure du secteur 7 est la source du signal détecté le 3 décembre. Activation du protocole NOVA." },
    { date: "2079-12-03T22:26:00Z", texte: "Premières mesures transmises par l'équipage : hauteur 3,2 m, cycle lumineux de 47 secondes, champ électromagnétique faible mais mesurable." },
  ],

  aVenir: ["Analyse des échantillons prélevés dans le secteur 7", "Nouvelles observations de la structure", "Point presse du Centre de Contrôle AURORA"],

  visuels: [
    { src: null, legende: "La structure dans la vallée d'Aurelia, caméra de casque", credit: "Équipage Odyssey IV" },
    { src: null, legende: "Représentation artistique de la structure dans son environnement", credit: "Gourmandises Studio" },
    { src: null, legende: "Relevé lumineux sur un cycle de 47 secondes", credit: "Télémétrie Odyssey IV" },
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

  document.querySelector("[data-disco-visuals]").innerHTML = DECOUVERTE.visuels.map((v, i) => `
    <li class="dvis">
      <div class="dvis__img">${v.src
        ? `<img src="${esc(v.src)}" alt="${esc(v.legende)}" loading="lazy" decoding="async">`
        : `<span class="frame__wait mono"><i aria-hidden="true"></i>Visuel en cours de validation</span>`}</div>
      <p class="dvis__cap mono"><span>${pad(i + 1)}</span>${esc(v.legende)}<em>${esc(v.credit)}</em></p>
    </li>`).join("");

  // cycle lumineux : compte à rebours et émission de la structure
  const stage = document.querySelector("[data-crystal]");
  const count = document.querySelector("[data-crystal-count]");
  const bar = document.querySelector("[data-crystal-bar]");
  const C = DECOUVERTE.cycle * 1000;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const t0 = performance.now() - C + 1500; // première émission peu après l'arrivée
  let prev = 0;
  const tick = () => {
    const t = (performance.now() - t0) % C;
    count.textContent = Math.ceil((C - t) / 1000);
    bar.style.transform = `scaleX(${t / C})`;
    if (t < prev && !reduce) { stage.classList.remove("is-emit"); void stage.offsetWidth; stage.classList.add("is-emit"); }
    prev = t;
  };
  tick();
  setInterval(tick, 250);
})();
