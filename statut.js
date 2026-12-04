/*
  Statut de l'équipage en temps réel (EVT11-E)

  Les données sont dans data/equipage.json : modifier ce fichier suffit à changer l'affichage
  (le module le relit toutes les minutes). Ce script ne contient que l'affichage.

  Confidentialité : uniquement statut, lieu à bord et heure du dernier contact.
  Aucune donnée médicale ou personnelle.
*/
(() => {
  const roots = [...document.querySelectorAll("[data-crew-status]")];
  if (!roots.length) return;

  const SRC = "data/equipage.json";
  const STATUTS = {
    service: { label: "En service", icon: "●" },
    repos: { label: "Repos", icon: "◐" },
    eva: { label: "En sortie (EVA)", icon: "◆" },
    mission: { label: "En mission", icon: "▲" },
    attente: { label: "Contact en attente", icon: "○" },
  };
  // calendrier de la mission : 2079 dans le récit = 2026 dans la réalité (même jour, même heure)
  const OFFSET_YEARS = 53;

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const fStamp = (iso) => { const d = new Date(iso); return `${pad(d.getUTCDate())}.${pad(d.getUTCMonth() + 1)}.${d.getUTCFullYear()} · ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`; };
  const realMs = (iso) => { const d = new Date(iso); d.setUTCFullYear(d.getUTCFullYear() - OFFSET_YEARS); return d.getTime(); };
  const ago = (iso) => {
    const m = Math.floor((Date.now() - realMs(iso)) / 60000);
    if (m < 1) return "à l'instant";
    if (m < 60) return `il y a ${m} min`;
    const h = Math.floor(m / 60);
    if (h < 24) return `il y a ${h} h${m % 60 ? ` ${pad(m % 60)}` : ""}`;
    const j = Math.floor(h / 24);
    return `il y a ${j} jour${j > 1 ? "s" : ""}`;
  };

  let data = null;

  function render() {
    if (!data) return;
    const membres = data.membres || [];
    const ok = membres.filter((m) => m.statut !== "attente").length;
    const latest = membres.map((m) => m.dernierContact).sort().pop();
    roots.forEach((root) => {
      root.querySelector("[data-cs-summary]").innerHTML = `
        <p class="cs-summary__count"><b>${ok}&nbsp;/&nbsp;${membres.length}</b> membres en contact avec le Centre de Contrôle</p>
        ${data.message ? `<p class="cs-summary__msg">${esc(data.message)}</p>` : ""}
        <p class="cs-summary__maj mono">Données mises à jour le <time datetime="${esc(data.maj)}">${fStamp(data.maj)}</time>${latest ? ` · dernier contact <span data-cs-ago="${esc(latest)}">${ago(latest)}</span>` : ""}</p>`;
      root.querySelector("[data-cs-list]").innerHTML = membres.map((m) => {
        const st = STATUTS[m.statut] || STATUTS.attente;
        return `
        <li class="cs-card cs-card--${esc(m.statut)}">
          <img class="cs-card__photo" src="${esc(m.photo)}" alt="Portrait de ${esc(m.grade)} ${esc(m.nom)}, ${esc(m.role.toLowerCase())}" width="96" height="96" loading="lazy" decoding="async">
          <div class="cs-card__body">
            <h3 class="cs-card__name"><span class="mono">${esc(m.grade)}</span> ${esc(m.nom)}</h3>
            <p class="cs-card__role">${esc(m.role)}</p>
            <p class="cs-card__status mono"><span aria-hidden="true">${st.icon}</span> ${st.label}</p>
            <dl class="cs-card__meta">
              <div><dt class="mono">Lieu</dt><dd>${esc(m.lieu)}</dd></div>
              <div><dt class="mono">Dernier contact</dt><dd><time datetime="${esc(m.dernierContact)}">${fStamp(m.dernierContact)}</time> <span class="cs-ago" data-cs-ago="${esc(m.dernierContact)}">${ago(m.dernierContact)}</span></dd></div>
            </dl>
            ${m.source ? `<p class="cs-card__src mono">Source : ${esc(m.source)}</p>` : ""}
          </div>
        </li>`;
      }).join("");
      root.classList.remove("is-loading", "is-error");
    });
  }

  async function load() {
    try {
      const r = await fetch(`${SRC}?t=${Date.now()}`, { cache: "no-store" });
      if (!r.ok) throw new Error(r.status);
      data = await r.json();
      render();
    } catch (e) {
      if (data) return; // on garde le dernier affichage
      roots.forEach((root) => {
        root.classList.add("is-error");
        root.querySelector("[data-cs-list]").innerHTML = `<li class="cs-error mono">Statut momentanément indisponible. Les informations vérifiées restent consultables dans le <a href="crise.html">centre de crise</a>.</li>`;
      });
    }
  }

  // les durées « il y a » avancent toutes seules, le fichier est relu chaque minute
  setInterval(() => document.querySelectorAll("[data-cs-ago]").forEach((el) => { el.textContent = ago(el.dataset.csAgo); }), 30000);
  setInterval(load, 60000);
  load();
})();
