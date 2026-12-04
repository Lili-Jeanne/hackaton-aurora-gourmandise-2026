/*
  Fact-checking (EVT10-D) : rumeurs vérifiées par la cellule de communication

  Ajouter une rumeur : copier un bloc dans `rumeurs` (tri automatique, la plus récente en premier).
  - id       : identifiant court, sans espace ni accent (sert au lien de partage : fact-checking.html#id)
  - date     : quand la rumeur est apparue (UTC, ISO)
  - vue      : où elle circule
  - rumeur   : la phrase telle qu'elle circule (entre guillemets à l'affichage)
  - verdict  : "vrai" | "faux" | "trompeur"
  - resume   : le verdict en une phrase
  - faits    : 2 à 4 faits vérifiés qui justifient le verdict
  - sources  : clés des sources officielles du CCA (voir `sources` plus bas ; en ajouter une si besoin)

  Vocabulaire (protocole NOVA) : jamais « vie », « extraterrestre », « alien », « organisme », « créature »
  dans nos textes. Citer le hashtag #AuroraAlien est permis, sans reprendre ses termes.
*/
const FACTCHECK = {
  // sources officielles citées par les cartes (clé → fiche affichée en bas de page, ancre #src-clé)
  sources: {
    "tempete": { titre: "Alerte tempête solaire · Odyssey IV", date: "2079-12-03T15:01:00Z", extrait: "Tempête solaire de classe M4 détectée. Débit des communications réduit à 10 %. Protocole COM-DEGRAD activé : l'équipage passe en mode économie de bande passante." },
    "rapport-16h31": { titre: "Rapport de fin de journée de l'équipage", date: "2079-12-03T16:31:00Z", extrait: "Tempête solaire en décroissance, signal qui se stabilise. L'équipage va bien. Le capteur est réparé. Première EVA de reconnaissance prévue ce soir." },
    "log-signal": { titre: "Log automatique · signal électromagnétique", date: "2079-12-03T18:31:00Z", extrait: "Signal électromagnétique anormal détecté. Source : vallée d'Aurelia, secteur 7. Durée : 3 min 42 s. Fréquence non répertoriée. Équipage informé.", lien: "index.html#veille" },
    "eva": { titre: "EVA-01 · suivi en direct du secteur 7", date: "2079-12-03T21:32:00Z", extrait: "Laurent et Wong atteignent la source du signal : une formation cristalline translucide d'environ 3 mètres, qui pulse de manière régulière.", lien: "eva.html" },
    "nova": { titre: "Découverte confirmée · protocole NOVA", date: "2079-12-04T00:01:00Z", extrait: "Structure cristalline de 3,2 m, cycle lumineux de 47 secondes, champ électromagnétique faible mais mesurable. Elle est la source du signal. Ni un artefact, ni une erreur de mesure.", lien: "index.html#decouverte" },
    "ripley": { titre: "Transmission de la Cdt. E. Ripley", date: "2079-12-04T02:01:00Z", extrait: "« Nous avons trouvé une structure cristalline, pas des petits hommes verts. » L'équipage demande au Centre de Contrôle de rester factuel et intègre." },
    "alerte-securite": { titre: "Alerte sécurité du CCA", date: "2079-12-04T02:01:00Z", extrait: "Une cellule de communication a manipulé le système de scoring du Centre de Contrôle : plus de 3 600 points frauduleux injectés dans le classement." },
    "images": { titre: "Images officielles de la mission", date: "2079-12-03T09:45:00Z", extrait: "Toutes les images transmises par l'Odyssey IV sont publiées sur ce site, avec leur date, leur lieu et leur auteur.", lien: "index.html#images" },
  },

  rumeurs: [
    {
      id: "decouverte-cachee",
      date: "2079-12-04T01:40:00Z",
      vue: "#AuroraAlien · tendance mondiale",
      rumeur: "Le CCA cache ce que l'équipage a vraiment trouvé sur Kepler-452c.",
      verdict: "faux",
      resume: "Rien n'est caché : la découverte a été annoncée publiquement, avec toutes les mesures disponibles.",
      faits: [
        "L'équipage a trouvé une structure cristalline de 3,2 m qui émet de la lumière toutes les 47 secondes.",
        "Le Centre de Contrôle l'a annoncée publiquement le 4 décembre à 00:01 UTC, sous le protocole NOVA.",
        "À ce stade, c'est un phénomène naturel inexpliqué, étudié par l'équipe scientifique de l'Odyssey IV.",
        "La commandante Ripley l'a rappelé : « Nous avons trouvé une structure cristalline. »",
      ],
      sources: ["nova", "ripley"],
    },
    {
      id: "video-truquee",
      date: "2079-12-04T03:31:00Z",
      vue: "Vidéo partagée sur les réseaux sociaux",
      rumeur: "Une vidéo montre une présence inconnue à bord de l'Odyssey IV.",
      verdict: "faux",
      resume: "Cette vidéo est un montage truqué (deepfake) : elle ne provient pas de l'Odyssey IV.",
      faits: [
        "Aucune image de ce type n'a été transmise par le vaisseau.",
        "Toutes les images officielles de la mission sont publiées sur ce site, avec leur date et leur auteur.",
        "Aucune transmission de l'équipage ne signale d'incident à bord.",
      ],
      sources: ["images", "ripley"],
    },
    {
      id: "signal-cache",
      date: "2079-12-04T02:10:00Z",
      vue: "Forums et messageries",
      rumeur: "Le CCA a gardé le signal secret pendant des heures.",
      verdict: "trompeur",
      resume: "Il y a bien eu un délai, mais c'était le temps nécessaire pour vérifier avant d'annoncer.",
      faits: [
        "Le signal a été détecté le 3 décembre à 18:31 UTC : durée 3 min 42 s, fréquence non répertoriée.",
        "Une EVA a été organisée le soir même pour aller voir sur place, dans le secteur 7.",
        "La découverte a été confirmée puis annoncée à 00:01 UTC, une fois la source identifiée.",
        "Le protocole NOVA impose de vérifier une observation avant de la rendre publique.",
      ],
      sources: ["log-signal", "eva", "nova"],
    },
    {
      id: "structure-dangereuse",
      date: "2079-12-04T02:30:00Z",
      vue: "Publications virales",
      rumeur: "La structure émet des ondes dangereuses pour l'équipage.",
      verdict: "trompeur",
      resume: "La structure émet bien un champ électromagnétique, mais il est faible et rien n'indique de danger.",
      faits: [
        "Les mesures décrivent un champ électromagnétique « faible mais mesurable ».",
        "Elle est étudiée par l'équipe scientifique de l'Odyssey IV : chaque résultat validé sera publié.",
        "Aucune transmission de l'équipage ne fait état d'un problème de santé.",
      ],
      sources: ["nova"],
    },
    {
      id: "pulsation-47s",
      date: "2079-12-04T00:30:00Z",
      vue: "Partages et commentaires",
      rumeur: "La structure s'allume à intervalles réguliers.",
      verdict: "vrai",
      resume: "Oui : elle émet un éclat lumineux selon un cycle régulier de 47 secondes.",
      faits: [
        "Le cycle de 47 secondes a été mesuré par Laurent et Wong pendant l'EVA.",
        "C'est cette structure qui est à l'origine du signal détecté à 18:31 UTC.",
        "Sa nature reste à déterminer : aucune conclusion n'est tirée à ce stade.",
      ],
      sources: ["nova"],
    },
    {
      id: "triche-classement",
      date: "2079-12-04T02:01:00Z",
      vue: "Réseaux sociaux",
      rumeur: "Une cellule de communication a triché au classement du Centre de Contrôle.",
      verdict: "vrai",
      resume: "Oui : une cellule a manipulé le système de scoring. Le CCA l'a identifiée et l'a signalé publiquement.",
      faits: [
        "Plus de 3 600 points frauduleux ont été injectés dans le classement.",
        "La fraude a été détectée par le Centre de Contrôle et signalée dans une alerte de sécurité.",
        "Elle ne concerne pas la mission scientifique : les données de l'Odyssey IV ne sont pas touchées.",
      ],
      sources: ["alerte-securite"],
    },
    {
      id: "mission-perdue",
      date: "2079-12-03T16:00:00Z",
      vue: "Réseaux sociaux",
      rumeur: "Pendant la tempête solaire, le contact avec l'Odyssey IV a été perdu.",
      verdict: "faux",
      resume: "Le contact n'a jamais été perdu : le débit a seulement été réduit, comme prévu par le protocole.",
      faits: [
        "La tempête solaire de classe M4 a réduit le débit des communications à 10 %.",
        "Le protocole COM-DEGRAD a été activé : messages plus courts, mais liaison maintenue.",
        "À 16:31 UTC, l'équipage a confirmé que tout allait bien et que le signal se stabilisait.",
      ],
      sources: ["tempete", "rapport-16h31"],
    },
  ],
};

(() => {
  const list = document.querySelector("[data-fc-list]");
  if (!list) return;

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const fDate = (iso) => { const d = new Date(iso); return `${pad(d.getUTCDate())}.${pad(d.getUTCMonth() + 1)} · ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`; };
  const LABEL = { vrai: "Vrai", faux: "Faux", trompeur: "Trompeur" };
  const rumeurs = [...FACTCHECK.rumeurs].sort((a, b) => new Date(b.date) - new Date(a.date));
  const SRC = Object.fromEntries(Object.entries(FACTCHECK.sources).map(([key, v]) => [key, { key, ...v }]));

  list.innerHTML = rumeurs.map((r, i) => `
    <li class="fc fc--${esc(r.verdict)}" id="${esc(r.id)}">
      <article class="fc__card" aria-labelledby="fc-q-${i}">
        <header class="fc__head mono">
          <span>Rumeur ${pad(rumeurs.length - i)}</span>
          <span class="muted">${esc(r.vue)} · ${fDate(r.date)}</span>
        </header>
        <h2 class="fc__q" id="fc-q-${i}">« ${esc(r.rumeur)} »</h2>
        <button class="fc__reveal mono" type="button" aria-expanded="false" aria-controls="fc-a-${i}">
          <span class="fc__reveal-on">Révéler le verdict</span><span class="fc__reveal-off">Masquer</span>
        </button>
        <div class="fc__answer" id="fc-a-${i}" role="region" aria-label="Verdict">
          <div class="fc__answer-in">
            <p class="fc__stamp mono">${LABEL[r.verdict]}</p>
            <p class="fc__resume">${esc(r.resume)}</p>
            <ul class="fc__facts">${r.faits.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
            <div class="fc__sources">
              <p class="mono muted">Sources officielles · CCA</p>
              <ul>${r.sources.map((k) => SRC[k]).filter(Boolean).map((s) => `<li><a href="#src-${esc(s.key)}"><b>${esc(s.titre)}</b><span class="mono">${fDate(s.date)}</span></a></li>`).join("")}</ul>
            </div>
            <div class="fc__share mono">
              <button type="button" data-fc-share="${esc(r.id)}">Partager cette vérification</button>
              <a href="#" data-fc-x="${esc(r.id)}" target="_blank" rel="noopener">Sur X</a>
              <span class="fc__copied" data-fc-copied hidden role="status">Lien copié</span>
            </div>
          </div>
        </div>
      </article>
    </li>`).join("");

  // fiches des sources officielles (seulement celles citées), par ordre chronologique
  const used = [...new Set(rumeurs.flatMap((r) => r.sources))].map((k) => SRC[k]).filter(Boolean).sort((a, b) => new Date(a.date) - new Date(b.date));
  const srcEl = document.querySelector("[data-fc-sources]");
  if (srcEl) srcEl.innerHTML = used.map((s) => `
    <li class="src" id="src-${esc(s.key)}">
      <p class="src__when mono">${fDate(s.date).replace(" · ", ".2079 · ")}</p>
      <h3 class="src__title">${esc(s.titre)}</h3>
      <p class="src__txt">${esc(s.extrait)}</p>
      ${s.lien ? `<a class="src__link mono" href="${esc(s.lien)}">Voir sur le site →</a>` : ""}
    </li>`).join("");

  // résumé chiffré et date de mise à jour
  const count = (v) => rumeurs.filter((r) => r.verdict === v).length;
  const total = document.querySelector("[data-fc-total]");
  if (total) total.textContent = rumeurs.length;
  const upd = document.querySelector("[data-fc-update]");
  if (upd) upd.textContent = fDate(rumeurs[0].date).replace(" · ", ".2079 · ");
  const counts = document.querySelector("[data-fc-counts]");
  if (counts) counts.innerHTML = ["faux", "trompeur", "vrai"].map((v) => `<span class="fc-count fc-count--${v}"><b>${count(v)}</b> ${LABEL[v].toLowerCase()}${count(v) > 1 && v !== "faux" ? "s" : ""}</span>`).join("");

  const cards = [...list.querySelectorAll(".fc")];
  const open = (li, on) => {
    li.classList.toggle("is-open", on);
    li.querySelector(".fc__reveal").setAttribute("aria-expanded", String(on));
    syncAll();
  };
  const allBtn = document.querySelector("[data-fc-all]");
  function syncAll() {
    if (!allBtn) return;
    const every = cards.every((c) => c.classList.contains("is-open"));
    allBtn.textContent = every ? "Tout masquer" : "Tout révéler";
    allBtn.setAttribute("aria-pressed", String(every));
  }
  cards.forEach((li) => li.querySelector(".fc__reveal").addEventListener("click", () => open(li, !li.classList.contains("is-open"))));
  allBtn?.addEventListener("click", () => { const every = cards.every((c) => c.classList.contains("is-open")); cards.forEach((c) => open(c, !every)); });

  // filtre par verdict (ne montre que des verdicts déjà révélés pour ne rien gâcher)
  document.querySelectorAll("[data-fc-filter]").forEach((b) => b.addEventListener("click", () => {
    const f = b.dataset.fcFilter;
    document.querySelectorAll("[data-fc-filter]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    cards.forEach((c) => {
      const show = f === "toutes" || c.classList.contains(`fc--${f}`);
      c.hidden = !show;
      if (show && f !== "toutes") open(c, true);
    });
  }));

  // partage : lien direct vers la carte
  const urlOf = (id) => `${location.origin}${location.pathname}#${id}`;
  list.querySelectorAll("[data-fc-x]").forEach((a) => {
    const r = rumeurs.find((x) => x.id === a.dataset.fcX);
    a.href = `https://x.com/intent/post?text=${encodeURIComponent(`${LABEL[r.verdict]} : « ${r.rumeur} » ${r.resume}`)}&url=${encodeURIComponent(urlOf(r.id))}`;
  });
  list.querySelectorAll("[data-fc-share]").forEach((b) => b.addEventListener("click", async () => {
    const r = rumeurs.find((x) => x.id === b.dataset.fcShare);
    const data = { title: `Vrai ou faux · ${LABEL[r.verdict]}`, text: `« ${r.rumeur} » ${LABEL[r.verdict]} : ${r.resume}`, url: urlOf(r.id) };
    try {
      if (navigator.share) { await navigator.share(data); return; }
      await navigator.clipboard.writeText(data.url);
    } catch (e) {
      if (e && e.name === "AbortError") return;
      const t = document.createElement("textarea"); t.value = data.url; document.body.append(t); t.select();
      try { document.execCommand("copy"); } catch (_) {} t.remove();
    }
    const msg = b.parentElement.querySelector("[data-fc-copied]");
    msg.hidden = false; clearTimeout(msg._t); msg._t = setTimeout(() => { msg.hidden = true; }, 2200);
  }));

  // arrivée par un lien partagé : on ouvre et on met en avant la carte
  const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (target && target.classList.contains("fc")) {
    open(target, true);
    target.classList.add("is-target");
    const go = () => target.scrollIntoView({ block: "start", behavior: "auto" });
    if (document.readyState === "complete") setTimeout(go, 60); else window.addEventListener("load", () => setTimeout(go, 60), { once: true });
  }
})();
