/*
  Journal de bord technique, Odyssey IV

  Ajouter un incident : copier un bloc dans INCIDENTS (le plus récent en premier n'est pas
  obligatoire, le tri est automatique).

  Faire évoluer un statut : ajouter une étape dans `etapes`, dans l'ordre :
    "detection" → "diagnostic" → "reparation" → "resolu"
  La dernière étape renseignée est l'étape en cours. Dès que "resolu" est ajoutée,
  l'incident passe au statut Résolu ; renseigner alors `resolution`.

  gravite : "faible" | "moyenne" | "haute"
  Dates en UTC, format ISO : "2079-12-03T09:47:00Z"
*/
const INCIDENTS = [
  {
    id: "EVT-02",
    nature: "Incident technique mineur",
    titre: "Défaillance capteur thermique, module 3",
    description:
      "Défaillance d'un capteur thermique dans le module 3. Le capteur concerné est redondant : la surveillance thermique du module reste assurée.",
    systeme: "Contrôle thermique · module 3",
    gravite: "faible",
    impact: "Négligeable",
    estimation: "4 h",
    intervenants: "T. Wong, N. Davis",
    etapes: [
      { etape: "detection", date: "2079-12-03T11:01:00Z", note: "Anomalie relevée par la télémétrie de bord." },
      { etape: "diagnostic", date: "2079-12-03T11:06:00Z", note: "Capteur redondant, aucun système critique touché." },
      { etape: "reparation", date: "2079-12-03T11:30:00Z", note: "Intervention de T. Wong et N. Davis sur le module 3." },
      { etape: "resolu", date: "2079-12-03T16:31:00Z", note: "Capteur réparé, confirmé dans le rapport de fin de journée." },
    ],
    resolution: "Capteur réparé par T. Wong et N. Davis. Surveillance thermique du module 3 nominale.",
    message: {
      texte:
        "Rien de grave, c'est un capteur redondant. Davis et moi on s'en occupe. Mais bon, 18 mois de voyage, fallait bien qu'un truc lâche un jour.",
      auteur: "T. Wong",
      role: "Ingénieure de bord",
    },
  },
];

(() => {
  const list = document.querySelector("[data-logs]");
  if (!list) return;

  const STEPS = [
    { key: "detection", label: "Détection" },
    { key: "diagnostic", label: "Diagnostic" },
    { key: "reparation", label: "Réparation" },
    { key: "resolu", label: "Résolu" },
  ];
  const SEV = { faible: "Faible", moyenne: "Moyenne", haute: "Haute" };
  const SEV_RANK = { faible: 1, moyenne: 2, haute: 3 };

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const fDate = (iso) => { const d = new Date(iso); return `${pad(d.getUTCDate())}.${pad(d.getUTCMonth() + 1)}.${d.getUTCFullYear()}`; };
  const fTime = (iso) => { const d = new Date(iso); return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`; };

  const statusOf = (inc) => (inc.etapes.some((e) => e.etape === "resolu") ? "resolu" : "en-cours");
  const startOf = (inc) => inc.etapes[0]?.date;
  const lastOf = (inc) => inc.etapes[inc.etapes.length - 1]?.date;

  const incidents = [...INCIDENTS].sort((a, b) => new Date(startOf(b)) - new Date(startOf(a)));

  const renderSteps = (inc) => {
    const reached = inc.etapes.map((e) => e.etape);
    const lastIdx = STEPS.findIndex((s) => s.key === reached[reached.length - 1]);
    const resolved = statusOf(inc) === "resolu";
    return STEPS.map((s, i) => {
      const data = inc.etapes.find((e) => e.etape === s.key);
      const state = resolved || i < lastIdx ? "is-done" : i === lastIdx ? "is-current" : "";
      let note = data?.note || "";
      if (state === "is-current") note = note || "En cours";
      if (!data && s.key === "reparation" && inc.estimation) note = `Durée estimée : ${inc.estimation}`;
      return `
        <li class="step ${state}">
          <span class="step__dot" aria-hidden="true"></span>
          <span class="step__name">${s.label}${state === "is-current" ? ' <em class="step__now">en cours</em>' : ""}
            ${note ? `<span class="step__note">${esc(note)}</span>` : ""}
          </span>
          <span class="step__time">${data ? fTime(data.date) : "--:--"}</span>
        </li>`;
    }).join("");
  };

  const renderIncident = (inc, i) => {
    const status = statusOf(inc);
    const start = startOf(inc);
    const open = i === 0 || location.hash === `#${inc.id.toLowerCase()}`;
    return `
      <li class="log log--${esc(inc.gravite)} reveal" id="${esc(inc.id.toLowerCase())}" data-status="${status}">
        <details${open ? " open" : ""}>
          <summary class="log__summary">
            <span class="log__id">${esc(inc.id)}</span>
            <span class="log__when mono">
              <time datetime="${esc(start)}">${fDate(start)}</time>
              <span>${fTime(start)} UTC</span>
            </span>
            <span class="log__title">
              <span class="mono log__nature">${esc(inc.nature)}</span>
              <strong>${esc(inc.titre)}</strong>
            </span>
            <span class="log__badges">
              <span class="sev sev--${esc(inc.gravite)}"><span class="sev__bars" aria-hidden="true"><i></i><i></i><i></i></span><span class="sr">Gravité </span>${SEV[inc.gravite] || esc(inc.gravite)}</span>
              <span class="status status--${status}"><i aria-hidden="true"></i>${status === "resolu" ? "Résolu" : "En cours"}</span>
            </span>
            <span class="log__toggle" aria-hidden="true"></span>
          </summary>

          <div class="log__body">
            <div class="log__report">
              <p class="log__desc">${esc(inc.description)}</p>
              <dl class="log__facts">
                <div><dt class="mono">Système</dt><dd>${esc(inc.systeme)}</dd></div>
                <div><dt class="mono">Gravité</dt><dd>${SEV[inc.gravite] || esc(inc.gravite)}</dd></div>
                <div><dt class="mono">Impact mission</dt><dd>${esc(inc.impact)}</dd></div>
                <div><dt class="mono">Intervenants</dt><dd>${esc(inc.intervenants)}</dd></div>
                <div><dt class="mono">Statut</dt><dd>${status === "resolu" ? "Résolu" : "En cours"} <span class="muted">· mis à jour à ${fTime(lastOf(inc))} UTC</span></dd></div>
                <div><dt class="mono">Résolution</dt><dd${inc.resolution ? "" : ' class="is-pending"'}>${
                  inc.resolution ? esc(inc.resolution) : `En attente. Réparation estimée : ${esc(inc.estimation || "à déterminer")}.`
                }</dd></div>
              </dl>
            </div>

            <div class="log__side">
              <p class="mono label">Progression</p>
              <ol class="steps">${renderSteps(inc)}</ol>
              ${inc.message ? `
              <figure class="log__quote">
                <figcaption class="mono">Message de bord</figcaption>
                <blockquote><p>« ${esc(inc.message.texte)} »</p></blockquote>
                <p class="mono log__author">${esc(inc.message.auteur)} <span>· ${esc(inc.message.role)}</span></p>
              </figure>` : ""}
            </div>
          </div>
        </details>
      </li>`;
  };

  list.innerHTML = incidents.map(renderIncident).join("") +
    `<li class="logs__empty mono" hidden>Aucun incident dans cette catégorie.</li>`;

  // tableau de bord
  const openOnes = incidents.filter((inc) => statusOf(inc) === "en-cours");
  const counts = { total: incidents.length, "en-cours": openOnes.length, resolu: incidents.length - openOnes.length };
  document.querySelectorAll("[data-count]").forEach((el) => { el.textContent = counts[el.dataset.count]; });

  const worst = Math.max(0, ...openOnes.map((inc) => SEV_RANK[inc.gravite] || 0));
  const state = worst >= 3 ? ["Alerte", "red"] : worst === 2 ? ["Sous surveillance", "amber"] : ["Nominal", "blue"];
  const stateEl = document.querySelector("[data-state]");
  if (stateEl) stateEl.innerHTML = `<span class="live live--${state[1]}"><i aria-hidden="true"></i>${state[0]}</span>`;

  const latest = incidents.flatMap((inc) => inc.etapes.map((e) => e.date)).sort().pop();
  const updated = document.querySelector("[data-updated]");
  if (updated && latest) updated.textContent = `${fDate(latest)} · ${fTime(latest)} UTC`;

  // filtres
  const chips = document.querySelectorAll("[data-filter]");
  const empty = list.querySelector(".logs__empty");
  chips.forEach((chip) => {
    const n = chip.dataset.filter === "all" ? counts.total : counts[chip.dataset.filter];
    chip.insertAdjacentHTML("beforeend", ` <span class="chip__n">${n}</span>`);
    chip.addEventListener("click", () => {
      const f = chip.dataset.filter;
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
      let shown = 0;
      list.querySelectorAll(".log").forEach((li) => {
        const hide = f !== "all" && li.dataset.status !== f;
        li.hidden = hide;
        if (!hide) shown++;
      });
      empty.hidden = shown > 0;
    });
  });
})();
