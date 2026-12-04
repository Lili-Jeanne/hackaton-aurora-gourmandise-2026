/*
  Décodeur du signal (EVT13-C)

  Ce qui vient des transmissions : cycle passé de 47 s à 4,7 s le 04.12 à 10:31 UTC (2079 dans le récit),
  champ électromagnétique ×10, séquence répétée détectée dans le signal.
  Ce qui est une reconstitution du CCA (outil de médiation) : 13 sous-impulsions par éclat (courte = 0,
  longue = 1), séquence de 11 éclats = 143 valeurs, figure de 13 × 11 ci-dessous.

  Modifier la figure : changer les lignes de `FIGURE` (13 caractères, « # » = 1, « . » = 0).
  Modifier le message final : `MESSAGE` (une ligne par entrée).

  Vocabulaire (protocole NOVA) : jamais « vie », « extraterrestre », « alien », « organisme », « créature ».
*/
const DECODEUR = {
  changement: Date.UTC(2026, 11, 4, 10, 31), // 04.12 · 10:31 UTC (heure réelle = heure du récit)
  periode: 4.7,
  FIGURE: [
    ".............",
    "..#..........",
    ".###.........",
    ".###....#.#.#",
    ".###.........",
    ".###.........",
    ".###....#.#.#",
    ".###.........",
    "..#..........",
    ".............",
    "#############",
  ],
  MESSAGE: [
    "Une forme verticale. Six points. Une ligne continue.",
    "Lecture possible : la structure, six repères, le sol de la vallée d'Aurelia.",
    "Six, c'est aussi le nombre de membres d'équipage à bord de l'Odyssey IV.",
    "Coïncidence, écho ou réponse ? Le protocole NOVA impose de ne rien conclure.",
    "Prochaine étape : l'analyse de l'équipe scientifique.",
  ],
};

(() => {
  const root = document.querySelector("[data-dc]");
  if (!root) return;
  const $ = (s, el = root) => el.querySelector(s);
  const $$ = (s, el = root) => [...el.querySelectorAll(s)];
  const NS = "http://www.w3.org/2000/svg";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const W = DECODEUR.FIGURE[0].length, H = DECODEUR.FIGURE.length;
  const BITS = DECODEUR.FIGURE.join("").split("").map((c) => (c === "#" ? 1 : 0));
  const N = BITS.length; // 143
  const STREAM = [...BITS, ...BITS, ...BITS];
  const fr = (n, d = 1) => n.toFixed(d).replace(".", ",");
  const svg = (tag, attrs, parent) => {
    const el = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    if (parent) parent.appendChild(el);
    return el;
  };

  /* ---------- progression ---------- */
  const done = new Set();
  const STEP_PCT = { 1: 20, 2: 45, 3: 75, 4: 100 };
  function unlock(n) {
    const step = $(`[data-dc-step="${n}"]`);
    if (!step) return;
    step.classList.add("is-open");
    $(`[data-dc-nav="${n}"]`).classList.add("is-open");
  }
  function complete(n) {
    if (done.has(n)) return;
    done.add(n);
    $(`[data-dc-nav="${n}"]`).classList.add("is-done");
    const next = $(`[data-dc-next="${n + 1}"]`);
    if (next) next.hidden = false;
    unlock(n + 1);
    const pct = Math.max(...[...done].map((d) => STEP_PCT[d]));
    $("[data-dc-pct]").textContent = pct;
    $("[data-dc-bar]").style.transform = `scaleX(${pct / 100})`;
  }
  function goTo(n) {
    $$("[data-dc-nav]").forEach((li) => li.classList.toggle("is-current", li.dataset.dcNav === String(n)));
    const step = $(`[data-dc-step="${n}"]`);
    step.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    const h = step.querySelector("h2");
    h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true });
  }
  $$("[data-dc-next]").forEach((b) => b.addEventListener("click", () => goTo(+b.dataset.dcNext)));
  $$("[data-dc-nav] a").forEach((a) => a.addEventListener("click", (e) => {
    const n = +a.parentElement.dataset.dcNav;
    e.preventDefault();
    if ($(`[data-dc-step="${n}"]`).classList.contains("is-open")) goTo(n);
  }));
  // l'étape visible devient l'étape courante du sommaire
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting && en.target.classList.contains("is-open")) {
        $$("[data-dc-nav]").forEach((li) => li.classList.toggle("is-current", li.dataset.dcNav === en.target.dataset.dcStep));
      }
    }), { rootMargin: "-40% 0px -55% 0px" });
    $$("[data-dc-step]").forEach((s) => io.observe(s));
  }

  /* ---------- réception en direct (en-tête) ---------- */
  const strip = $("[data-dc-strip]");
  strip.innerHTML = "<i></i>".repeat(W);
  const cells = [...strip.children];
  let lastRow = -1;
  function liveTick() {
    const t = (Date.now() - DECODEUR.changement) / 1000;
    if (t < 0) {
      $("[data-dc-live-seq]").textContent = "Cycle de 47 s";
      $("[data-dc-live-row]").textContent = "changement à 10:31 UTC";
      return;
    }
    const k = Math.floor(t / DECODEUR.periode), row = k % H, seq = Math.floor(k / H) + 1;
    const p = (t % DECODEUR.periode) / DECODEUR.periode; // avancement dans l'éclat
    const shown = Math.min(W, Math.floor(p * W * 1.6)); // les 13 sous-impulsions arrivent pendant l'éclat
    if (row !== lastRow) { lastRow = row; cells.forEach((c) => c.classList.remove("is-on", "is-in")); }
    cells.forEach((c, i) => {
      c.classList.toggle("is-in", i < shown);
      c.classList.toggle("is-on", i < shown && BITS[row * W + i] === 1);
    });
    $("[data-dc-live-seq]").textContent = `Séquence n°${seq.toLocaleString("fr-FR")}`;
    $("[data-dc-live-row]").textContent = `éclat ${row + 1}/${H}`;
  }
  liveTick();
  setInterval(liveTick, 120);

  /* ---------- étape 1 : le signal brut ---------- */
  const wave = $("[data-dc-wave]");
  (function drawWave() {
    const L = 46, R = 790, T = 22, B = 182, t0 = -120, t1 = 60;
    const x = (t) => L + ((t - t0) / (t1 - t0)) * (R - L);
    const y = (v) => B - v * (B - T);
    // axes et repères horaires
    svg("line", { x1: L, x2: R, y1: B, y2: B, class: "dc-axis" }, wave);
    [-120, -60, 0, 60].forEach((t) => {
      const lb = svg("text", { x: x(t), y: B + 22, class: "dc-tick", "text-anchor": t === 60 ? "end" : t === -120 ? "start" : "middle" }, wave);
      const m = 31 + t / 60;
      lb.textContent = `10:${String(Math.floor(m)).padStart(2, "0")}`;
    });
    // éclats : 47 s avant 10:31 (faible), 4,7 s ensuite (×10)
    const before = [-12, -59, -106], after = [];
    for (let t = 0; t <= t1; t += DECODEUR.periode) after.push(t);
    const pulse = (t, at, amp, rise, dec) => {
      const p = t - at;
      return p < 0 ? 0 : p < rise ? amp * (p / rise) : amp * Math.exp(-(p - rise) / dec);
    };
    let d = "";
    for (let i = 0; i <= 900; i++) {
      const t = t0 + ((t1 - t0) * i) / 900;
      let v = 0.03 + 0.008 * Math.sin(t * 9.1);
      before.forEach((a) => { v += pulse(t, a, 0.09, 2, 6); });
      after.forEach((a) => { v += pulse(t, a, 0.82, 0.25, 0.7); });
      d += `${i ? "L" : "M"}${x(t).toFixed(1)},${y(Math.min(1, v)).toFixed(1)}`;
    }
    svg("line", { x1: x(0), x2: x(0), y1: T - 10, y2: B, class: "dc-switch" }, wave);
    const lb = svg("text", { x: x(0) - 8, y: T + 2, class: "dc-switch-t", "text-anchor": "end" }, wave);
    lb.textContent = "10:31 · cycle 4,7 s · champ ×10";
    const lb2 = svg("text", { x: x(-60), y: y(0.09) - 26, class: "dc-tick", "text-anchor": "middle" }, wave);
    lb2.textContent = "1 éclat / 47 s";
    const path = svg("path", { d, class: "dc-line" }, wave);
    if (!reduce) {
      const len = path.getTotalLength();
      path.style.strokeDasharray = len; path.style.strokeDashoffset = len;
      const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { path.classList.add("is-drawn"); path.style.strokeDashoffset = 0; io.disconnect(); } });
      io.observe(wave);
    }
  })();

  $('[data-dc-do="zoom"]').addEventListener("click", (e) => {
    const zoom = $("[data-dc-zoom]"), sub = $("[data-dc-sub]");
    zoom.hidden = false;
    const row = 3, bits = BITS.slice(row * W, row * W + W);
    sub.innerHTML = "";
    const slot = 650 / W;
    svg("line", { x1: 0, x2: 650, y1: 100, y2: 100, class: "dc-axis" }, sub);
    bits.forEach((b, i) => {
      const w = b ? slot * 0.72 : slot * 0.26;
      const r = svg("rect", { x: i * slot + (slot - w) / 2, y: 18, width: w, height: 82, class: `dc-subp ${b ? "is-long" : ""}` }, sub);
      r.style.animationDelay = `${reduce ? 0 : i * 70}ms`;
      const tx = svg("text", { x: i * slot + slot / 2, y: 122, class: "dc-tick", "text-anchor": "middle" }, sub);
      tx.textContent = b;
    });
    $("[data-dc-bits]").textContent = `Lecture : ${bits.join(" ")}`;
    e.currentTarget.disabled = true;
    complete(1);
  });

  /* ---------- étape 2 : la répétition ---------- */
  const streamEl = $("[data-dc-stream]");
  streamEl.innerHTML = STREAM.map((b) => `<i${b ? ' class="is-1"' : ""}></i>`).join("");
  const corr = (lag) => { // corrélation de Pearson entre la suite et sa copie décalée
    const a = STREAM.slice(0, STREAM.length - lag), b = STREAM.slice(lag);
    const ma = a.reduce((s, v) => s + v, 0) / a.length, mb = b.reduce((s, v) => s + v, 0) / b.length;
    let num = 0, da = 0, db = 0;
    a.forEach((v, i) => { num += (v - ma) * (b[i] - mb); da += (v - ma) ** 2; db += (b[i] - mb) ** 2; });
    return da && db ? num / Math.sqrt(da * db) : 0;
  };
  $('[data-dc-do="corr"]').addEventListener("click", (e) => {
    const btn = e.currentTarget, el = $("[data-dc-corr]");
    btn.disabled = true;
    $("[data-dc-corr-fig]").hidden = false;
    el.innerHTML = "";
    const MAX = 160, L = 40, R = 790, T = 16, B = 168;
    const x = (l) => L + ((l - 0.5) / MAX) * (R - L), bw = (R - L) / MAX;
    const y = (v) => B - Math.max(0, v) * (B - T);
    svg("line", { x1: L, x2: R, y1: B, y2: B, class: "dc-axis" }, el);
    [1, 13, 50, 100, 143, 160].forEach((l) => {
      const t = svg("text", { x: x(l), y: B + 20, class: `dc-tick${l === 143 ? " dc-tick--hi" : ""}`, "text-anchor": "middle" }, el);
      t.textContent = l;
    });
    const vals = Array.from({ length: MAX }, (_, i) => corr(i + 1));
    const bars = vals.map((v, i) => svg("rect", { x: x(i + 1) - bw * 0.35, y: B, width: bw * 0.7, height: 0, class: `dc-bar${i + 1 === N ? " is-peak" : (i + 1) % W === 0 ? " is-sec" : ""}` }, el));
    const cursor = svg("line", { x1: L, x2: L, y1: T - 8, y2: B, class: "dc-cursor" }, el);
    const finish = () => {
      cursor.remove();
      const pk = svg("text", { x: x(N), y: T - 2, class: "dc-switch-t", "text-anchor": "end" }, el);
      pk.textContent = "pic : 143 →";
      // coloration des trois répétitions dans la suite
      [...streamEl.children].forEach((c, i) => c.classList.add(`seq-${Math.floor(i / N) + 1}`));
      streamEl.classList.add("is-split");
      const res = $("[data-dc-corr-res]");
      res.hidden = false;
      res.innerHTML = `Pic principal à <b>143</b> : la suite se répète à l'identique toutes les 143 valeurs, soit 11 éclats (${fr(11 * DECODEUR.periode)} s).<br>Pics plus modestes aux multiples de <b>13</b> (39, 52, 91…) : la longueur d'un éclat.`;
      complete(2);
    };
    if (reduce) {
      bars.forEach((b, i) => { b.setAttribute("y", y(vals[i])); b.setAttribute("height", B - y(vals[i])); });
      finish();
      return;
    }
    let i = 0;
    const step = () => {
      for (let k = 0; k < 3 && i < MAX; k++, i++) {
        bars[i].setAttribute("y", y(vals[i])); bars[i].setAttribute("height", B - y(vals[i]));
        cursor.setAttribute("x1", x(i + 1)); cursor.setAttribute("x2", x(i + 1));
      }
      if (i < MAX) requestAnimationFrame(step); else finish();
    };
    requestAnimationFrame(step);
  });

  /* ---------- étape 3 : la mise en forme ---------- */
  const grid = $("[data-dc-grid]"), range = $("[data-dc-width]");
  grid.innerHTML = BITS.map((b) => `<i${b ? ' class="is-1"' : ""}></i>`).join("");
  function shape() {
    const w = +range.value, rows = Math.floor(N / w), rest = N % w;
    grid.style.setProperty("--cols", w);
    $("[data-dc-wval]").textContent = w;
    const ok = w === W;
    $("[data-dc-wtxt]").textContent = rest ? `143 = ${rows} lignes de ${w} + ${rest} valeur${rest > 1 ? "s" : ""} en trop` : `143 = ${rows} lignes × ${w} colonnes : aucun reste`;
    grid.classList.toggle("is-match", ok);
    grid.setAttribute("aria-label", ok ? "Les 143 valeurs sur 13 colonnes : une figure apparaît." : `Les 143 valeurs sur ${w} colonnes : pas de forme lisible.`);
    if (ok) complete(3);
  }
  range.addEventListener("input", shape);
  shape();
  let hintLevel = 0;
  const HINTS = [
    "À l'étape 02, des pics plus modestes revenaient aux multiples de 13.",
    "143 = 11 × 13. Seules deux largeurs donnent un rectangle sans reste : 11 et 13.",
  ];
  $("[data-dc-hint]").addEventListener("click", (e) => {
    const t = $("[data-dc-hint-txt]");
    t.hidden = false;
    t.textContent = HINTS.slice(0, ++hintLevel).join(" ");
    if (hintLevel >= HINTS.length) e.currentTarget.hidden = true;
    else e.currentTarget.textContent = "Un autre indice ?";
  });

  /* ---------- étape 4 : la lecture ---------- */
  const fin = $("[data-dc-final]");
  fin.style.setProperty("--cols", W);
  fin.innerHTML = BITS.map((b, i) => {
    const r = Math.floor(i / W), c = i % W;
    const zone = !b ? "" : r === H - 1 ? "obs-3" : c >= 7 ? "obs-2" : "obs-1";
    return `<i class="${b ? "is-1 " : ""}${zone}" style="--d:${r * 60 + c * 8}ms"></i>`;
  }).join("");
  let obs = 0;
  const obsBtn = $('[data-dc-do="obs"]');
  const typeMsg = () => {
    const box = $("[data-dc-final-msg]"), el = $("[data-dc-type]");
    box.hidden = false;
    if (reduce) { el.innerHTML = DECODEUR.MESSAGE.map((l) => `<span>${l}</span>`).join(""); return; }
    let li = 0, ci = 0, span = null;
    const tick = () => {
      if (li >= DECODEUR.MESSAGE.length) { el.classList.add("is-done"); return; }
      if (!span) { span = document.createElement("span"); el.appendChild(span); }
      span.textContent = DECODEUR.MESSAGE[li].slice(0, ++ci);
      if (ci >= DECODEUR.MESSAGE[li].length) { li++; ci = 0; span = null; setTimeout(tick, 420); } else setTimeout(tick, 22);
    };
    tick();
  };
  obsBtn.addEventListener("click", () => {
    obs++;
    fin.dataset.obs = obs;
    $$("[data-obs]").forEach((li) => li.classList.toggle("is-shown", +li.dataset.obs <= obs));
    if (obs === 1) fin.classList.add("is-drawn");
    if (obs >= 3) {
      obsBtn.hidden = true;
      $("[data-dc-hyps]").hidden = false;
      complete(4);
      typeMsg();
      setTimeout(() => $("[data-dc-final-msg]").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" }), 200);
    }
  });

  /* ---------- recommencer ---------- */
  $("[data-dc-reset]").addEventListener("click", () => { window.scrollTo(0, 0); location.reload(); });
  // le navigateur peut garder la position du curseur : on repart toujours de 8 colonnes
  range.value = 8; shape();
})();
