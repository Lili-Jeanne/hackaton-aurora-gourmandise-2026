/*
  Centre de crise (EVT11-D) : informations vérifiées et démentis, au même endroit

  Mettre à jour :
  - `etat` : "crise" (bandeau rouge) ou "stabilisee" (bandeau neutre). Test : crise.html?etat=crise
  - `fil` : ajouter une ligne en haut (tri automatique, la plus récente en premier). Chaque information
    est horodatée (UTC) et cite sa source.
  - `video` : renseigner `src` (fichier .mp4 dans assets/) quand la vidéo de l'équipage est prête.
  - Les démentis viennent automatiquement de factcheck.js (verdicts « faux » et « trompeur »).

  Vocabulaire (protocole NOVA) : jamais « vie », « extraterrestre », « alien », « organisme », « créature ».
*/
const CRISE = {
  etat: "stabilisee",
  maj: "2079-12-04T10:31:00Z",

  etats: {
    crise: { label: "Crise médiatique en cours", texte: "Des contenus faux circulent sur la mission. Seules les informations publiées sur cette page sont vérifiées par le Centre de Contrôle AURORA." },
    stabilisee: { label: "Situation stabilisée", texte: "Les rumeurs ont été démenties et les familles de l'équipage rassurées. Cette page reste la référence pour toute information vérifiée." },
  },

  // démenti officiel de la cellule (texte du communiqué EVT-11, PDF dans assets/docs/)
  dementi: {
    date: "2079-12-04T03:50:00Z",
    titre: "Démenti de la rumeur et de la vidéo truquée sur l'Odyssey IV",
    destinataires: "Médias, grand public, familles, communauté scientifique",
    intro: "Depuis plusieurs heures, une rumeur reprise par quatre chaînes de télévision nationales affirme que le Centre de Contrôle Aurora (CCA) dissimulerait une découverte faite par l'équipage de l'Odyssey IV. Le CCA dément formellement cette rumeur, point par point.",
    points: [
      { rumeur: "Le CCA cache une découverte", texte: "La découverte a été annoncée publiquement le 4 décembre à 00:01, sous protocole NOVA, avec ses mesures : une structure cristalline translucide de 3,2 mètres, un cycle lumineux de 47 secondes, un champ électromagnétique faible." },
      { rumeur: "Une vidéo montre une présence inconnue à bord", texte: "Cette vidéo est un montage truqué (deepfake). Elle n'a été produite ni par le CCA ni par l'Odyssey IV." },
      { rumeur: "L'équipage est menacé", texte: "Les six membres d'équipage sont en sécurité et en contact régulier avec le CCA." },
      { rumeur: "Les données sont gardées secrètes", texte: "Les mesures sont partagées avec la communauté scientifique internationale." },
    ],
    citation: { texte: "Nous avons trouvé une structure cristalline, pas des petits hommes verts.", auteur: "Cdt. E. Ripley, commandante de la mission" },
    sections: [
      { titre: "Respect des familles", texte: "Le CCA condamne fermement le harcèlement subi par la famille d'un membre d'équipage, sollicitée par des journalistes jusqu'à son domicile. Les familles des astronautes ne sont pas des sources d'information. Nous demandons à tous les médias de les laisser en paix." },
      { titre: "Les preuves à venir", texte: "Une vidéo des six membres de l'équipage, réunis à bord et en bonne santé, diffusée dans les prochaines heures. Ce centre de crise en ligne, qui rassemble toutes les informations vérifiées et les démentis. Le statut de l'équipage en temps réel, consultable sur ce même site." },
      { titre: "Transparence", texte: "Depuis le début de la mission, le CCA publie chaque information dès qu'elle est vérifiée : premières images, incident technique, tempête solaire, découverte. Il continuera de le faire. Les seules sources fiables sont les canaux officiels du CCA." },
    ],
    signature: "Cellule de communication du Centre de Contrôle AURORA",
    pdf: "assets/docs/dementi-officiel-cca.pdf",
  },

  fil: [
    { date: "2079-12-04T10:31:00Z", type: "info", titre: "La structure modifie son cycle de pulsation", texte: "Log automatique de l'Odyssey IV : le cycle passe de 47 secondes à 4,7 secondes et le champ électromagnétique est dix fois plus intense. L'équipe scientifique analyse les données.", source: "Log automatique · Odyssey IV" },
    { date: "2079-12-04T05:31:00Z", type: "rassurant", titre: "Les familles de l'équipage ont été rassurées", texte: "L'équipage confirme que les familles ont été contactées et rassurées, et remercie le Centre de Contrôle pour sa réactivité.", source: "Transmission de l'équipage" },
    { date: "2079-12-04T03:50:00Z", type: "dementi", titre: "Démenti officiel du Centre de Contrôle", texte: "Le CCA dément point par point : la découverte a été annoncée publiquement, la vidéo est un montage truqué, les six membres d'équipage sont en sécurité et les mesures sont partagées avec la communauté scientifique.", source: "Communiqué de la cellule de communication du CCA", lien: "#dementi" },
    { date: "2079-12-04T03:31:00Z", type: "alerte", titre: "Vidéo truquée identifiée, familles sollicitées", texte: "Une vidéo truquée circule et la rumeur est reprise par 4 chaînes de télévision. La famille d'un membre d'équipage est sollicitée à son domicile. Le standard du CCA reçoit un volume d'appels exceptionnel.", source: "Centre de Contrôle AURORA" },
    { date: "2079-12-04T02:01:00Z", type: "dementi", titre: "La commandante Ripley répond à #AuroraAlien", texte: "« Nous avons trouvé une structure cristalline, pas des petits hommes verts. » L'équipage demande de rester factuel.", source: "Transmission de la Cdt. E. Ripley" },
    { date: "2079-12-04T00:01:00Z", type: "info", titre: "Découverte confirmée, protocole NOVA activé", texte: "Structure cristalline de 3,2 m, cycle lumineux de 47 secondes, champ électromagnétique faible mais mesurable. Elle est la source du signal du 3 décembre.", source: "Communiqué de découverte · CCA", lien: "index.html#decouverte" },
    { date: "2079-12-03T18:31:00Z", type: "info", titre: "Signal électromagnétique détecté dans le secteur 7", texte: "Durée 3 min 42 s, fréquence non répertoriée. L'équipage est informé.", source: "Log automatique · Odyssey IV", lien: "index.html#veille" },
  ],

  preuves: [
    { titre: "Images officielles de la mission", texte: "Toutes les images transmises par l'Odyssey IV, avec leur date, leur lieu et leur auteur.", lien: "index.html#images" },
    { titre: "Parcours de l'EVA dans le secteur 7", texte: "Carte et fil horodaté de la sortie de Laurent et Wong jusqu'à la structure.", lien: "eva.html" },
    { titre: "Mesures du signal", texte: "Le cycle et le champ électromagnétique mesurés, reconstitués en temps réel.", lien: "index.html#signal" },
    { titre: "Toutes les rumeurs vérifiées", texte: "Vrai, faux ou trompeur : chaque verdict avec ses sources.", lien: "fact-checking.html" },
  ],

  video: {
    src: null, // ex. "assets/videos/equipage.mp4"
    poster: null,
    titre: "Les six membres de l'équipage réunis",
    legende: "Message vidéo de l'équipage complet de l'Odyssey IV",
  },

  faq: [
    { q: "Y a-t-il une présence inconnue à bord de l'Odyssey IV ?", r: "Non. La vidéo qui le prétend est un montage truqué. Aucune transmission de l'équipage ne signale d'incident à bord." },
    { q: "Qu'a découvert l'équipage ?", r: "Une structure cristalline de 3,2 mètres dans le secteur 7 de la vallée d'Aurelia. Elle émet de la lumière selon un cycle régulier et un champ électromagnétique. Sa nature n'est pas encore déterminée : c'est un phénomène naturel inexpliqué." },
    { q: "Pourquoi le cycle de la structure a-t-il changé ?", r: "On ne le sait pas encore. Le changement a été enregistré à 10:31 UTC et l'équipe scientifique analyse les données. Aucune conclusion n'est tirée à ce stade." },
    { q: "Comment reconnaître une fausse information sur la mission ?", r: "Vérifiez la source et la date. Toute information officielle est publiée sur ce site, horodatée en UTC. Une vidéo ou une image sans origine claire doit être considérée comme non vérifiée." },
    { q: "Le standard du CCA est saturé, comment s'informer ?", r: "Cette page rassemble toutes les informations vérifiées et elle est mise à jour à chaque transmission. Merci de la consulter avant d'appeler le standard." },
    { q: "Je suis journaliste, qui contacter ?", r: "La cellule de communication répond aux médias via le contact presse. Merci de ne pas solliciter les familles des astronautes." },
  ],
};

(() => {
  const root = document.querySelector("[data-crise]");
  if (!root) return;

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const fDate = (iso) => { const d = new Date(iso); return `${pad(d.getUTCDate())}.${pad(d.getUTCMonth() + 1)}.${d.getUTCFullYear()}`; };
  const fTime = (iso) => { const d = new Date(iso); return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`; };
  const stamp = (iso) => `<time datetime="${esc(iso)}">${fDate(iso)} · <b>${fTime(iso)} UTC</b></time>`;
  const $ = (s) => root.querySelector(s);

  // état
  const q = new URLSearchParams(location.search).get("etat");
  const etat = CRISE.etats[q] ? q : CRISE.etat;
  root.classList.add(`is-${etat}`);
  $("[data-crise-etat]").textContent = CRISE.etats[etat].label;
  $("[data-crise-etat-txt]").textContent = CRISE.etats[etat].texte;
  $("[data-crise-maj]").innerHTML = stamp(CRISE.maj);

  // démenti officiel
  const d = CRISE.dementi;
  $("[data-crise-dementi]").innerHTML = `
    <p class="cr-meta mono">Communiqué officiel · publié le ${stamp(d.date)}</p>
    <h3 class="cr-dementi__title">${esc(d.titre)}</h3>
    <p class="cr-dementi__to mono">À : ${esc(d.destinataires)}</p>
    <p>${esc(d.intro)}</p>
    <ul class="cr-points">${d.points.map((pt) => `
      <li><p class="cr-points__q">« ${esc(pt.rumeur)} »</p><p><b class="cr-points__v mono">Faux.</b> ${esc(pt.texte)}</p></li>`).join("")}
    </ul>
    <blockquote class="cr-quote"><p>« ${esc(d.citation.texte)} »</p><cite class="mono">${esc(d.citation.auteur)}</cite></blockquote>
    ${d.sections.map((x) => `<h4 class="cr-dementi__h mono">${esc(x.titre)}</h4><p>${esc(x.texte)}</p>`).join("")}
    <div class="cr-dementi__foot">
      <p class="cr-dementi__sign mono">${esc(d.signature)}</p>
      ${d.pdf ? `<a class="cr-dementi__pdf mono" href="${esc(d.pdf)}" download>Télécharger le communiqué (PDF)</a>` : ""}
    </div>`;

  // démentis détaillés (depuis factcheck.js)
  const fc = typeof FACTCHECK !== "undefined" ? FACTCHECK.rumeurs.filter((r) => r.verdict !== "vrai").sort((a, b) => new Date(b.date) - new Date(a.date)) : [];
  $("[data-crise-fc]").innerHTML = fc.map((r) => `
    <li class="cr-fc">
      <span class="cr-fc__v cr-fc__v--${esc(r.verdict)} mono">${r.verdict === "faux" ? "Faux" : "Trompeur"}</span>
      <div>
        <p class="cr-fc__q">« ${esc(r.rumeur)} »</p>
        <p class="cr-fc__a">${esc(r.resume)}</p>
        <p class="cr-meta mono">Rumeur apparue le ${stamp(r.date)} · <a href="fact-checking.html#${esc(r.id)}">Voir la vérification</a></p>
      </div>
    </li>`).join("");

  // fil des informations vérifiées
  const TYPES = { info: "Information", rassurant: "Rassurant", dementi: "Démenti", alerte: "Alerte" };
  $("[data-crise-fil]").innerHTML = [...CRISE.fil].sort((a, b) => new Date(b.date) - new Date(a.date)).map((f) => `
    <li class="cr-fil cr-fil--${esc(f.type)}">
      <p class="cr-fil__when mono">${stamp(f.date)}</p>
      <div>
        <p class="cr-fil__type mono">${TYPES[f.type] || ""}</p>
        <h3 class="cr-fil__title">${esc(f.titre)}</h3>
        <p class="cr-fil__txt">${esc(f.texte)}</p>
        <p class="cr-meta mono">Source : ${esc(f.source)}${f.lien ? ` · <a href="${esc(f.lien)}">Voir</a>` : ""}</p>
      </div>
    </li>`).join("");

  // preuves
  $("[data-crise-preuves]").innerHTML = CRISE.preuves.map((p) => `
    <li><a class="cr-proof" href="${esc(p.lien)}"><b>${esc(p.titre)}</b><span>${esc(p.texte)}</span><i aria-hidden="true">→</i></a></li>`).join("");

  // vidéo de l'équipage : chargée seulement au clic (page légère)
  const v = CRISE.video, vEl = $("[data-crise-video]");
  vEl.innerHTML = v.src
    ? `<button class="cr-video__play" type="button" aria-label="Lire la vidéo : ${esc(v.titre)}">${v.poster ? `<img src="${esc(v.poster)}" alt="" loading="lazy">` : ""}<span class="mono">▶ Lire la vidéo</span></button>`
    : `<p class="cr-video__wait mono">Vidéo en cours de transmission<br><span>Elle sera publiée ici dès réception.</span></p>`;
  vEl.nextElementSibling.innerHTML = `<b>${esc(v.titre)}</b> · ${esc(v.legende)}`;
  vEl.querySelector(".cr-video__play")?.addEventListener("click", () => {
    vEl.innerHTML = `<video src="${esc(v.src)}" controls autoplay playsinline${v.poster ? ` poster="${esc(v.poster)}"` : ""}></video>`;
  });

  // faq
  $("[data-crise-faq]").innerHTML = CRISE.faq.map((f) => `
    <details class="cr-faq"><summary>${esc(f.q)}</summary><p>${esc(f.r)}</p></details>`).join("");
})();
