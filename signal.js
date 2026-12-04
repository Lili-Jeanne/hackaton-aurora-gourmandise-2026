/*
  Visualiseur du signal du secteur 7 (EVT09-F)

  Le tracé est synchronisé sur l'heure réelle : la pulsation n°1 correspond à la confirmation NOVA
  (04.12 · 00:01 UTC). Tous les visiteurs voient donc les éclats au même moment.

  Le rythme change au fil des transmissions : ajouter une ligne dans `regimes` (début en UTC, période,
  durée de l'éclat, décroissance, intensité du champ par rapport au départ).

  Vocabulaire (protocole NOVA) : jamais « vie », « extraterrestre », « alien », « organisme », « créature ».
*/
const SIGNAL = {
  reference: Date.UTC(2026, 11, 4, 0, 1),  // pulsation n°1 : confirmation NOVA, 04.12 · 00:01 UTC (2079 dans le récit)
  fond: 0.12,                              // niveau lumineux de fond (part du maximum)
  regimes: [
    // depuis (UTC, heure réelle), période (s), montée de l'éclat (s), décroissance (s), champ (× départ)
    { depuis: Date.UTC(2026, 11, 4, 0, 1), periode: 47, eclat: 2, decroissance: 6, champ: 1 },
    { depuis: Date.UTC(2026, 11, 4, 10, 31), periode: 4.7, eclat: 0.2, decroissance: 0.6, champ: 10 },
  ],
};

(() => {
  const root = document.querySelector("[data-signal]");
  if (!root) return;

  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];
  const canvas = $("[data-sig-canvas]"), ctx = canvas.getContext("2d");
  const tip = $("[data-sig-tip]"), emitter = $("[data-sig-emitter]");
  const ring = $("[data-sig-ring]"), glyph = $("[data-sig-glyph]");
  const out = {
    clock: $("[data-sig-clock]"), mode: $("[data-sig-mode]"), next: $("[data-sig-next]"),
    light: $("[data-sig-light]"), em: $("[data-sig-em]"), pulses: $("[data-sig-pulses]"), axis: $("[data-sig-axis-l]"),
    freq: $("[data-sig-freq]"), freqTxt: $("[data-sig-freq-txt]"), emTxt: $("[data-sig-em-txt]"),
  };
  const btnPlay = $("[data-sig-play]"), btnLive = $("[data-sig-live]");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pad = (n) => String(n).padStart(2, "0");
  const fr = (n, d = 1) => n.toFixed(d).replace(".", ",");

  // modèle du signal : t = secondes depuis la pulsation n°1, découpé en régimes successifs
  const R = SIGNAL.regimes.map((r) => ({ ...r, t: (r.depuis - SIGNAL.reference) / 1000 }));
  R.forEach((r, i) => { // nombre de pulsations avant ce régime
    r.avant = i ? R[i - 1].avant + Math.ceil((r.t - R[i - 1].t) / R[i - 1].periode) : 0;
  });
  const reg = (t) => { let r = R[0]; for (const x of R) if (t >= x.t) r = x; return r; };
  const phase = (t) => { const r = reg(t); return ((t - r.t) % r.periode + r.periode) % r.periode; };
  const pulseNo = (t) => { const r = reg(t); return r.avant + Math.floor((t - r.t) / r.periode) + 1; };
  const shape = (p, r) => (p < r.eclat ? p / r.eclat : Math.exp(-(p - r.eclat) / r.decroissance));
  const noise = (t, a) => a * (Math.sin(t * 7.13) * 0.5 + Math.sin(t * 13.7 + 1.3) * 0.3 + Math.sin(t * 29.3 + 2.1) * 0.2);
  const light = (t) => Math.min(1, SIGNAL.fond + (1 - SIGNAL.fond) * shape(phase(t), reg(t)) + noise(t, 0.012));
  // champ affiché relativement au maximum du régime en cours (l'intensité absolue est indiquée à part)
  const em = (t) => { const r = reg(t), d = r.eclat * 0.4; return Math.min(1, Math.max(0, 0.34 + 0.6 * shape(phase(t - d), r) + noise(t * 0.6, 0.022))); };
  const pulsesIn = (t0, t1) => { // instants des pulsations visibles
    const out = [];
    R.forEach((r, i) => {
      const end = i + 1 < R.length ? R[i + 1].t : Infinity;
      const a = Math.max(t0, r.t), b = Math.min(t1, end);
      if (a > b) return;
      for (let k = Math.ceil((a - r.t) / r.periode); r.t + k * r.periode <= b && r.t + k * r.periode < end; k++) out.push({ t: r.t + k * r.periode, n: r.avant + k + 1 });
    });
    return out;
  };
  const live = () => (Date.now() - SIGNAL.reference) / 1000;
  const C0 = () => reg(st.sim).periode;

  // état : `sim` = instant affiché (s depuis la pulsation n°1)
  const st = { sim: live(), follow: true, paused: false, speed: 1, win: 3, chan: { light: true, em: true }, hover: null };
  // archive : ?regime=47 rejoue le premier rythme, avant l'accélération de 10:31 (utilisé par le récit de la mission)
  const archive = new URLSearchParams(location.search).get("regime") === "47";
  if (archive) { st.sim = R[0].t + 5 * 3600; st.follow = false; }
  let lastFrame = performance.now(), visible = true, W = 0, H = 0, dpr = 1, prevPulse = pulseNo(st.sim);

  function setPressed(sel, val, attr) { $$(sel).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset[attr] === String(val)))); }
  function sync() {
    const behind = live() - st.sim;
    const isLive = st.follow;
    out.mode.textContent = st.paused ? "Pause" : st.speed > 1 ? `Relecture ×${st.speed}` : isLive ? "Direct" : archive && reg(st.sim) === R[0] ? "Archive · 04.12" : `Différé −${Math.round(behind)} s`;
    root.classList.toggle("is-paused", st.paused);
    root.classList.toggle("is-live", isLive);
    btnPlay.setAttribute("aria-pressed", String(st.paused));
    btnPlay.querySelector("span").textContent = st.paused ? "Reprendre" : "Pause";
    btnLive.disabled = isLive;
    setPressed("[data-sig-speed]", st.speed, "sigSpeed");
  }

  btnPlay.addEventListener("click", () => { st.paused = !st.paused; st.follow = false; sync(); });
  btnLive.addEventListener("click", () => { st.sim = live(); st.follow = true; st.paused = false; st.speed = 1; sync(); });
  $$("[data-sig-speed]").forEach((b) => b.addEventListener("click", () => {
    const v = +b.dataset.sigSpeed;
    // relecture : on remonte de quelques cycles puis on rattrape le direct en accéléré
    if (v > 1 && live() - st.sim < 1) st.sim = live() - Math.min(10, v * 2) * C0();
    st.speed = v; st.paused = false; st.follow = false; sync();
  }));
  $$("[data-sig-win]").forEach((b) => b.addEventListener("click", () => { st.win = +b.dataset.sigWin; setPressed("[data-sig-win]", st.win, "sigWin"); draw(); }));
  $$("[data-sig-chan]").forEach((b) => b.addEventListener("click", () => {
    const k = b.dataset.sigChan;
    st.chan[k] = !st.chan[k];
    if (!st.chan.light && !st.chan.em) st.chan[k === "light" ? "em" : "light"] = true; // au moins un canal
    $$("[data-sig-chan]").forEach((x) => x.setAttribute("aria-pressed", String(st.chan[x.dataset.sigChan])));
    root.classList.toggle("no-light", !st.chan.light); root.classList.toggle("no-em", !st.chan.em);
    draw();
  }));

  // survol / toucher : lecture des valeurs à un instant du tracé
  const PAD = { l: 8, r: 14, t: 26, b: 12 };
  function pointer(e) {
    const r = canvas.getBoundingClientRect();
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
    st.hover = x >= PAD.l && x <= W - PAD.r ? x : null;
    draw();
  }
  canvas.addEventListener("pointermove", pointer);
  canvas.addEventListener("pointerdown", pointer);
  canvas.addEventListener("pointerleave", () => { st.hover = null; draw(); });

  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    draw();
  }

  function draw() {
    if (!W) return;
    const C = C0(), span = st.win * C, t1 = st.sim, t0 = t1 - span;
    const iw = W - PAD.l - PAD.r, ih = H - PAD.t - PAD.b;
    const x = (t) => PAD.l + ((t - t0) / span) * iw;
    const y = (v) => PAD.t + (1 - v) * ih;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    // grille horizontale
    ctx.strokeStyle = "rgba(245,244,223,.08)"; ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) { const yy = Math.round(y(i / 4)) + 0.5; ctx.beginPath(); ctx.moveTo(PAD.l, yy); ctx.lineTo(W - PAD.r, yy); ctx.stroke(); }
    // graduations temporelles
    const step = [0.5, 1, 2, 5, 10, 30, 60].find((s) => span / s <= 16) || 120;
    ctx.strokeStyle = "rgba(245,244,223,.05)";
    for (let t = Math.ceil(t0 / step) * step; t <= t1; t += step) { const xx = Math.round(x(t)) + 0.5; ctx.beginPath(); ctx.moveTo(xx, PAD.t); ctx.lineTo(xx, H - PAD.b); ctx.stroke(); }

    // repères de pulsation
    ctx.font = "700 11px 'Anonymous Pro', monospace"; ctx.textAlign = "center";
    let lastLabel = -1e9;
    pulsesIn(Math.max(0, t0), t1).forEach((p) => {
      const xx = Math.round(x(p.t)) + 0.5;
      ctx.strokeStyle = "rgba(255,171,59,.35)"; ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(xx, PAD.t - 4); ctx.lineTo(xx, H - PAD.b); ctx.stroke(); ctx.setLineDash([]);
      if (xx - lastLabel > 64 && xx > PAD.l + 22 && xx < W - PAD.r - 22) { ctx.fillStyle = "rgba(255,171,59,.85)"; ctx.fillText(`n°${p.n}`, xx, 14); lastLabel = xx; }
    });
    // changement de régime visible dans la fenêtre
    R.slice(1).forEach((r) => {
      if (r.t <= t0 || r.t >= t1) return;
      const xx = Math.round(x(r.t)) + 0.5;
      ctx.strokeStyle = "rgba(238,21,21,.8)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xx, PAD.t - 4); ctx.lineTo(xx, H - PAD.b); ctx.stroke(); ctx.lineWidth = 1;
      ctx.fillStyle = "#ff5a4f"; ctx.textAlign = "left"; ctx.fillText(`cycle ${String(r.periode).replace(".", ",")} s`, xx + 6, PAD.t + 12); ctx.textAlign = "center";
    });

    // courbes
    const n = Math.max(240, Math.round(iw / 0.75));
    const curve = (fn, color, fill) => {
      ctx.beginPath();
      for (let i = 0; i <= n; i++) { const t = t0 + (i / n) * span; const px = x(t), py = y(fn(t)); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      if (fill) {
        ctx.save(); ctx.lineTo(x(t1), y(0)); ctx.lineTo(x(t0), y(0)); ctx.closePath();
        const g = ctx.createLinearGradient(0, PAD.t, 0, H - PAD.b); g.addColorStop(0, fill); g.addColorStop(1, "rgba(255,171,59,0)");
        ctx.fillStyle = g; ctx.fill(); ctx.restore();
        ctx.beginPath();
        for (let i = 0; i <= n; i++) { const t = t0 + (i / n) * span; const px = x(t), py = y(fn(t)); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      }
      ctx.strokeStyle = color; ctx.lineWidth = 1.6; ctx.lineJoin = "round"; ctx.stroke();
    };
    if (st.chan.em) curve(em, "rgba(238,21,21,.9)");
    if (st.chan.light) curve(light, "#FFAB3B", "rgba(255,171,59,.28)");

    // tête de lecture
    const hx = x(t1);
    ctx.strokeStyle = "rgba(245,244,223,.5)"; ctx.beginPath(); ctx.moveTo(hx - 0.5, PAD.t - 4); ctx.lineTo(hx - 0.5, H - PAD.b); ctx.stroke();
    if (st.chan.light) { ctx.fillStyle = "#FFAB3B"; ctx.beginPath(); ctx.arc(hx, y(light(t1)), 4, 0, 7); ctx.fill(); }
    if (st.chan.em) { ctx.fillStyle = "#EE1515"; ctx.beginPath(); ctx.arc(hx, y(em(t1)), 3, 0, 7); ctx.fill(); }

    // curseur de survol
    if (st.hover != null) {
      const th = t0 + ((st.hover - PAD.l) / iw) * span;
      ctx.strokeStyle = "rgba(245,244,223,.7)"; ctx.setLineDash([2, 3]);
      ctx.beginPath(); ctx.moveTo(st.hover + 0.5, PAD.t - 4); ctx.lineTo(st.hover + 0.5, H - PAD.b); ctx.stroke(); ctx.setLineDash([]);
      const d = new Date(SIGNAL.reference + th * 1000);
      const k = pulseNo(th), p = phase(th);
      tip.innerHTML = `<b>${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())} UTC</b>`
        + `<span>${k >= 1 ? `Pulsation n°${k} + ${fr(p)} s` : "Avant la confirmation"}</span>`
        + (st.chan.light ? `<span class="viz__tip-l">Lumière ${Math.round(light(th) * 100)} %</span>` : "")
        + (st.chan.em ? `<span class="viz__tip-e">Champ EM ${Math.round(em(th) * 100)} %${reg(th).champ > 1 ? ` · ×${reg(th).champ}` : ""}</span>` : "");
      tip.hidden = false;
      const tw = tip.offsetWidth;
      tip.style.left = `${Math.min(W - tw - 4, Math.max(4, st.hover + 12 > W - tw - 4 ? st.hover - tw - 12 : st.hover + 12))}px`;
    } else tip.hidden = true;
  }

  function tick(now) {
    const dt = Math.min(0.5, (now - lastFrame) / 1000);
    lastFrame = now;
    const L = live();
    if (st.follow) st.sim = L;
    else if (!st.paused) {
      st.sim += dt * st.speed;
      if (st.sim >= L) { // impossible d'afficher le futur : on rattrape le direct
        st.sim = L; st.speed = 1; st.follow = true; sync();
      }
    }

    const r = reg(st.sim), C = r.periode, p = phase(st.sim), k = pulseNo(st.sim);
    out.next.textContent = C < 10 ? (C - p).toFixed(1).replace(".", ",") : Math.ceil(C - p);
    out.light.textContent = Math.round(light(st.sim) * 100);
    out.em.textContent = Math.round(em(st.sim) * 100);
    out.pulses.textContent = Math.max(0, k).toLocaleString("fr-FR");
    if (out.freq && out.freq.dataset.p !== String(C)) {
      out.freq.dataset.p = String(C);
      out.freq.textContent = (1 / C).toFixed(C < 10 ? 3 : 4).replace(".", ",");
      out.freqTxt.textContent = `1 éclat / ${String(C).replace(".", ",")} s`;
      out.emTxt.textContent = r.champ > 1 ? `×${r.champ} depuis le changement de cycle` : "relatif · faible mais mesurable";
      out.axis.textContent = `−${fr(st.win * C, C < 10 ? 1 : 0)} s`;
    }
    const d = new Date(SIGNAL.reference + st.sim * 1000);
    out.clock.textContent = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
    ring.style.strokeDashoffset = String(100 - (p / C) * 100);
    glyph.style.setProperty("--glow", light(st.sim).toFixed(3));
    if (k !== prevPulse) {
      if (k > prevPulse && !st.paused && !reduce) { emitter.classList.remove("is-pulse"); void emitter.offsetWidth; emitter.classList.add("is-pulse"); }
      prevPulse = k;
    }
    if (visible) draw();
  }

  // boucle : ~60 i/s, 4 i/s si mouvements réduits, rien hors écran
  let last = 0;
  const loop = (now) => {
    if (!reduce || now - last > 250) { tick(now); last = now; }
    requestAnimationFrame(loop);
  };
  if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(root);
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas); else window.addEventListener("resize", resize);

  const axis = () => { const C = C0(); out.axis.textContent = `−${fr(st.win * C, C < 10 ? 1 : 0)} s`; };
  $$("[data-sig-win]").forEach((b) => b.addEventListener("click", axis));
  axis();
  resize(); sync();
  requestAnimationFrame(loop);
})();
