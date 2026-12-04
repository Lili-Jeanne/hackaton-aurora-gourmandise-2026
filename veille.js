/*
  Veille signal, Odyssey IV

  PASSER EN PUBLIC : remplacer diffusion: "confidentiel" par diffusion: "public".
  C'est la seule ligne à changer le jour de l'annonce : les champs masqués se dévoilent,
  le tampon passe de « Confidentiel » à « Communiqué public » et le texte d'intro change.
  Aperçu sans rien modifier : ajouter ?diffusion=public (ou ?diffusion=confidentiel) à l'adresse.

  Champs de l'alerte : { label, valeur, classifie }
    classifie: true → masqué tant que la diffusion est confidentielle.
  Mises à jour : { date, texte, classifie }, la plus récente est affichée en premier.
  Ajouter une mise à jour : copier un bloc dans `majs`.
  `aVenir` : créneaux réservés aux prochains communiqués (vider le tableau quand ils sont publiés).

  Dates en UTC, format ISO : "2079-12-03T11:26:00Z"
*/
const VEILLE = {
  diffusion: "confidentiel", // "confidentiel" | "public"

  intro: {
    confidentiel:
      "Les capteurs de l'Odyssey IV surveillent Kepler-452c en continu. Une activité inhabituelle a été relevée ; les éléments sont en cours de vérification et seront communiqués dès leur validation.",
    public:
      "Les capteurs de l'Odyssey IV ont détecté un signal électromagnétique anormal dans la vallée d'Aurelia, secteur 7. Le Centre de Contrôle AURORA lève aujourd'hui la confidentialité sur les premières données.",
  },

  alerte: {
    id: "ALR-001",
    titre: "Signal anormal détecté",
    statut: "Analyse en cours",
    detection: "2079-12-03T18:31:00Z",
    champs: [
      { label: "Source", valeur: "Log automatique, capteurs de l'Odyssey IV", classifie: false },
      { label: "Nature", valeur: "Signal électromagnétique anormal", classifie: false },
      { label: "Origine", valeur: "Vallée d'Aurelia, secteur 7", classifie: true },
      { label: "Durée", valeur: "3 min 42 s", classifie: true },
      { label: "Fréquence", valeur: "Non répertoriée dans les bases de données connues", classifie: true },
    ],
    note: {
      confidentiel: "Informations sous embargo jusqu'à validation par le Centre de Contrôle AURORA.",
      public: "Communiqué validé par le Centre de Contrôle AURORA. Prochain point presse annoncé ici.",
    },
  },

  majs: [
    { date: "2079-12-03T18:31:00Z", texte: "Détection automatique d'un signal électromagnétique anormal. Équipage informé.", classifie: false },
    { date: "2079-12-03T19:46:00Z", texte: "Aucune correspondance dans les bases connues. Le Dr. Patel demande une EVA d'investigation, la commandante Ripley évalue les risques.", classifie: true },
    { date: "2079-12-03T22:01:00Z", texte: "EVA en cours : Laurent et Wong en approche de la zone d'émission.", classifie: true },
  ],

  aVenir: ["Résultats de l'investigation sur site", "Communiqué officiel du Centre de Contrôle AURORA"],
};

(() => {
  const card = document.querySelector("[data-alerte]");
  if (!card) return;

  const q = new URLSearchParams(location.search).get("diffusion");
  const mode = q === "public" || q === "confidentiel" ? q : VEILLE.diffusion;
  const pub = mode === "public";
  document.documentElement.dataset.diffusion = mode;

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const fDate = (iso) => { const d = new Date(iso); return `${pad(d.getUTCDate())}.${pad(d.getUTCMonth() + 1)}.${d.getUTCFullYear()}`; };
  const fTime = (iso) => { const d = new Date(iso); return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`; };

  // le texte masqué n'est pas écrit dans la page : seule une barre de longueur voisine l'est
  const redact = (txt) => `<span class="redact" style="--w:${Math.min(Math.max(String(txt).length, 6), 34)}ch" role="img" aria-label="Information classifiée"></span>`;
  const show = (item) => (item.classifie && !pub ? redact(item.valeur ?? item.texte) : esc(item.valeur ?? item.texte));

  const intro = document.querySelector("[data-veille-intro]");
  if (intro) intro.textContent = VEILLE.intro[mode];

  const a = VEILLE.alerte;
  card.innerHTML = `
    <div class="alerte__head">
      <p class="mono">Dernière alerte</p>
      <span class="stamp mono">${pub ? "Communiqué public" : "Confidentiel"}</span>
    </div>
    <p class="alerte__id">${esc(a.id)}</p>
    <h3 class="alerte__title">${esc(a.titre)}</h3>
    <p class="alerte__status mono"><span class="live"><i></i><span>${esc(a.statut)}</span></span></p>
    <dl class="alerte__fields">
      <div><dt class="mono">Détection</dt><dd>${fDate(a.detection)} · ${fTime(a.detection)} UTC</dd></div>
      ${a.champs.map((c) => `<div><dt class="mono">${esc(c.label)}</dt><dd>${show(c)}</dd></div>`).join("")}
    </dl>
    <p class="alerte__note mono">${esc(a.note[mode])}</p>`;

  const list = document.querySelector("[data-majs]");
  const majs = [...VEILLE.majs].sort((x, y) => new Date(y.date) - new Date(x.date));
  list.innerHTML =
    VEILLE.aVenir.map((t) => `
      <li class="maj maj--next">
        <p class="maj__when mono">À venir</p>
        <p class="maj__txt">${esc(t)}</p>
        <span class="maj__tag mono">En attente</span>
      </li>`).join("") +
    majs.map((m, i) => `
      <li class="maj${i === 0 ? " maj--last" : ""}">
        <p class="maj__when mono"><time datetime="${esc(m.date)}">${fDate(m.date)} · <b>${fTime(m.date)}</b></time></p>
        <p class="maj__txt">${show(m)}</p>
        ${m.classifie && !pub ? '<span class="maj__tag mono">Classifié</span>' : i === 0 ? '<span class="maj__tag maj__tag--new mono">Dernière</span>' : ""}
      </li>`).join("");

  /* oscilloscope : bruit de fond + impulsions anormales régulières */
  const canvas = document.querySelector(".scope__canvas");
  const ctx = canvas && canvas.getContext("2d");
  if (!ctx) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scope = canvas.closest(".scope");
  const sinceEl = document.querySelector("[data-scope-since]");
  const levelEl = document.querySelector("[data-scope-level]");
  const countEl = document.querySelector("[data-scope-count]");
  const PERIOD = 4.2; // s, période de démonstration
  let w = 0, h = 0, dpr = 1, count = 47, lastPulse = performance.now();

  const size = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const draw = (t) => {
    const storm = document.documentElement.classList.contains("is-degraded");
    ctx.clearRect(0, 0, w, h);
    const mid = h * 0.55;
    const phase = (t % PERIOD) / PERIOD; // position de l'impulsion qui traverse l'écran
    ctx.lineWidth = 1.5;
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (let x = 0; x <= w; x += 2) {
      const u = x / w;
      let y = Math.sin(u * 38 + t * 3) * 3 + Math.sin(u * 91 - t * 5) * 1.6;
      y += (Math.random() - 0.5) * (storm ? 9 : 3);
      const d = (u - phase) * 34;
      y -= Math.exp(-d * d) * h * 0.38 * Math.cos(d * 3.2); // l'anomalie
      x ? ctx.lineTo(x, mid + y) : ctx.moveTo(x, mid + y);
    }
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(Math.max(phase - 0.12, 0), "#FFAB3B");
    g.addColorStop(phase, "#EE1515");
    g.addColorStop(Math.min(phase + 0.12, 1), "#FFAB3B");
    ctx.strokeStyle = g;
    ctx.shadowColor = "rgba(238, 21, 21, .6)";
    ctx.shadowBlur = 8;
    ctx.stroke();
    ctx.shadowBlur = 0;
  };

  size();
  window.addEventListener("resize", size);

  if (reduce) { draw(PERIOD * 0.6); return; }

  let visible = false, raf = 0, prevPhase = 0;
  const start = performance.now();
  const loop = (now) => {
    const t = (now - start) / 1000;
    draw(t);
    const phase = (t % PERIOD) / PERIOD;
    if (phase >= 0.5 && prevPhase < 0.5) { // l'impulsion passe au centre
      lastPulse = now;
      countEl.textContent = ++count;
      levelEl.textContent = "+" + (280 + Math.floor(Math.random() * 70));
      scope.classList.remove("is-pulse"); void scope.offsetWidth; scope.classList.add("is-pulse");
    }
    prevPhase = phase;
    sinceEl.textContent = Math.floor((now - lastPulse) / 1000);
    raf = visible ? requestAnimationFrame(loop) : 0;
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !raf) raf = requestAnimationFrame(loop);
  }).observe(canvas);
})();
