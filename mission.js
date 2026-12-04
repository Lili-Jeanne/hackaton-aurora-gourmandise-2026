/*
  AURORA, le récit de la mission (EVT14-A) · moteur de lecture

  Chaque scène <section class="sc" data-dur="…"> contient des éléments .b avec :
    data-at   seconde d'apparition (temps local à la scène)
    data-out  seconde de disparition (facultatif, sinon jusqu'à la fin de la scène)
  Tout est calculé à partir du temps : on peut mettre en pause, avancer, reculer.
  Effets pilotés par le temps : data-type (texte tapé), data-video (vidéo synchronisée),
  data-decode (figure du décodeur), data-cycle (47 → 4,7 s), data-count (compteurs).

  Le son d'ambiance est synthétisé dans le navigateur (aucun fichier audio).
*/
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const body = document.body;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- chronologie ---------- */
  const scenes = $$(".sc").map((el) => ({ el, dur: +el.dataset.dur, title: el.dataset.title, beats: $$(".b", el) }));
  let acc = 0;
  scenes.forEach((s) => { s.start = acc; acc += s.dur; });
  const TOTAL = acc;
  const fmt = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
  $("[data-dur]", $(".hud")).textContent = fmt(TOTAL);
  $("[data-total]").textContent = `${Math.floor(TOTAL / 60)} min ${String(Math.round(TOTAL % 60)).padStart(2, "0")}`;

  // préparation des éléments
  scenes.forEach((s) => {
    s.beats.forEach((b) => {
      b._at = +(b.dataset.at || 0);
      b._out = b.dataset.out ? +b.dataset.out : s.dur + 1;
    });
    $$("[data-type]", s.el).forEach((el) => { el._full = el.textContent.trim().replace(/\s+\n/g, "\n"); el.textContent = ""; el.setAttribute("aria-label", el._full); });
  });

  $$("[data-karaoke]").forEach((el) => {
    el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    const words = [];
    const wrap = (txt, hi) => txt.split(/(\s+)/).map((part) => {
      if (!part.trim()) return document.createTextNode(part);
      const w = document.createElement("span"); w.className = hi ? "w hi" : "w"; w.textContent = part; w.setAttribute("aria-hidden", "true"); words.push(w); return w;
    });
    [...el.childNodes].forEach((node) => {
      const parts = wrap(node.textContent, node.nodeType === 1);
      node.replaceWith(...parts);
    });
    // poids : longueur du mot + pause après la ponctuation
    let cum = 0;
    words.forEach((w) => { cum += w.textContent.length + 2; w._cum = cum - w.textContent.length - 2 + 1; if (/[.,…!?]$/.test(w.textContent)) cum += /[,]$/.test(w.textContent) ? 4 : 9; });
    el._words = words; el._total = cum;
    // voix off : début de chaque phrase dans l'enregistrement, les mots se répartissent dans la phrase
    if (el.dataset.sync) {
      el._sync = el.dataset.sync.split(/\s+/).map(Number);
      let si = 0, sc = 0; el._sent = [0];
      words.forEach((w) => { w._s = si; sc += w.textContent.length + 2; w._rel = sc - w.textContent.length - 2 + 1; if (/[.!?]$/.test(w.textContent)) { el._sent[si] = sc; si++; sc = 0; el._sent[si] = 0; } });
    }
  });
  $$("[data-wave]").forEach((w) => { w.innerHTML = "<i></i>".repeat(56); w._bars = [...w.children]; });

  /* ---------- barre de chapitres ---------- */
  const bar = $("[data-bar]");
  bar.innerHTML = scenes.map((s, i) => `<button type="button" class="hud__seg" style="flex:${s.dur}" data-seg="${i}" aria-label="Chapitre : ${s.title}"><span class="hud__fill"></span><span class="hud__lbl">${s.title}</span></button>`).join("");
  const segs = $$(".hud__seg", bar);
  segs.forEach((b, i) => b.addEventListener("click", (e) => {
    const r = b.getBoundingClientRect();
    // clic souris : position cliquée ; clavier (Entrée) : début du chapitre
    const k = e.detail > 0 ? Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) : 0;
    seek(scenes[i].start + k * scenes[i].dur);
    if (e.detail > 0) b.blur();
    poke();
  }));
  bar.addEventListener("keyup", (e) => { if (e.key === " ") e.preventDefault(); });
  bar.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { seek(time + 5); e.preventDefault(); }
    if (e.key === "ArrowLeft") { seek(time - 5); e.preventDefault(); }
  });

  /* ---------- son : nappe + musique synthétisée, calée sur le temps du récit ---------- */
  // tempo choisi pour que 4,7 s = 2 mesures (32 doubles croches) : le signal retour tombe en rythme
  const STEP = 4.7 / 32;
  const CH = {
    Am: { r: 55, t: [220, 261.63, 329.63] }, F: { r: 43.65, t: [174.61, 220, 261.63] },
    C: { r: 65.41, t: [196, 261.63, 329.63] }, G: { r: 49, t: [196, 246.94, 293.66] },
    E: { r: 41.2, t: [164.81, 207.65, 246.94] }, Dm: { r: 36.71, t: [146.83, 174.61, 220] },
  };
  const PROG = { calm: ["Am", "F", "C", "G"], tense: ["Am", "Am", "F", "E"], storm: ["Dm", "Dm", "Am", "E"], lift: ["F", "C", "G", "Am"], rise: ["Am", "F", "C", "G"] };
  const SCENE_PROG = { crises: "tense", generique: "lift", final: "rise" };
  // data-energy="2,8:1,44.6:2" : niveau 2, puis 1 à 8 s, puis 2 à 44,6 s (temps local de la scène)
  scenes.forEach((s) => {
    s.energy = (s.el.dataset.energy || "1").split(",").map((p, k) => {
      const [a, b] = p.includes(":") ? p.split(":") : ["0", p];
      return { at: +a, e: b === "intro" ? "intro" : +b };
    });
  });
  const energyAt = (s, local) => { let e = s.energy[0].e; s.energy.forEach((x) => { if (local >= x.at) e = x.e; }); return e; };
  let ac = null, master = null, musicBus = null, fxBus = null, padBus = null, soundOn = true, noiseBuf = null, nextStep = null;

  function initAudio() {
    if (ac) return;
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const comp = ac.createDynamicsCompressor();
      comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = 0.005; comp.release.value = 0.2;
      comp.connect(ac.destination);
      master = ac.createGain(); master.gain.value = 0; master.connect(comp);
      // nappe grave continue
      const drone = ac.createGain(); drone.gain.value = 0.06; drone.connect(master);
      const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 520; lp.Q.value = 0.6; lp.connect(drone);
      [55, 82.41, 110, 164.81].forEach((f, i) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = i % 2 ? "triangle" : "sine"; o.frequency.value = f; o.detune.value = (i - 1.5) * 6;
        g.gain.value = [0.5, 0.28, 0.16, 0.08][i];
        const lfo = ac.createOscillator(), lg = ac.createGain();
        lfo.frequency.value = 0.05 + i * 0.03; lg.gain.value = g.gain.value * 0.5;
        lfo.connect(lg); lg.connect(g.gain); lfo.start();
        o.connect(g); g.connect(lp); o.start();
      });
      // musique et effets, avec une réverbération synthétique
      musicBus = ac.createGain(); musicBus.gain.value = 0.22; musicBus.connect(master);
      fxBus = ac.createGain(); fxBus.gain.value = 0.3; fxBus.connect(master);
      padBus = ac.createGain(); padBus.gain.value = 1; padBus.connect(musicBus);
      const rev = ac.createConvolver(), len = ac.sampleRate * 2.6, ir = ac.createBuffer(2, len, ac.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
      rev.buffer = ir;
      const revOut = ac.createGain(); revOut.gain.value = 0.5; rev.connect(revOut); revOut.connect(master);
      ac._rev = rev;
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    } catch (e) { ac = null; }
  }
  let duck = 1;
  function setLevel() {
    if (!ac) return;
    const target = soundOn && playing ? duck : 0;
    master.gain.cancelScheduledValues(ac.currentTime);
    master.gain.setTargetAtTime(target, ac.currentTime, 0.35);
  }
  const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
  function osc(type, f, t, dur, peak, dest, { a = 0.005, cut = 0, q = 0.8, glide = 0, send = 0 } = {}) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (glide) o.frequency.exponentialRampToValueAtTime(glide, t + dur * 0.6);
    let node = o;
    if (cut) { const fl = ac.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.setValueAtTime(cut, t); fl.Q.value = q; o.connect(fl); node = fl; }
    node.connect(g); g.connect(dest); if (send) { const sg = ac.createGain(); sg.gain.value = send; g.connect(sg); sg.connect(ac._rev); }
    env(g, t, a, peak, dur); o.start(t); o.stop(t + a + dur + 0.05);
  }
  function noise(t, dur, peak, type, freq, dest, q = 1) {
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q;
    src.connect(f); f.connect(g); g.connect(dest); env(g, t, 0.002, peak, dur); src.start(t); src.stop(t + dur + 0.05);
    return f;
  }
  const kick = (t, v = 1) => { osc("sine", 150, t, 0.42, 0.95 * v, musicBus, { glide: 42 }); noise(t, 0.02, 0.25 * v, "lowpass", 2500, musicBus); };
  const snare = (t, v = 1) => { noise(t, 0.18, 0.5 * v, "bandpass", 1900, musicBus, 0.7); osc("triangle", 210, t, 0.1, 0.25 * v, musicBus); };
  const hat = (t, v = 1, open = false) => noise(t, open ? 0.22 : 0.045, 0.16 * v, "highpass", 7500, musicBus);
  function chime(t, f, v = 1) {
    [[1, 1], [2.01, 0.42], [3.02, 0.18], [4.17, 0.08]].forEach(([m, g]) => osc("sine", f * m, t, 2.4 / m, 0.22 * v * g, fxBus, { a: 0.004, send: 0.7 }));
  }
  function boom(t) { osc("sine", 110, t, 1.1, 0.9, musicBus, { glide: 32 }); noise(t, 0.6, 0.18, "lowpass", 600, musicBus); }
  function riser(t, dur) {
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = noiseBuf; src.loop = true; f.type = "bandpass"; f.Q.value = 2;
    f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(5000, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.28, t + dur * 0.95); g.gain.linearRampToValueAtTime(0, t + dur + 0.05);
    src.connect(f); f.connect(g); g.connect(musicBus); src.start(t); src.stop(t + dur + 0.1);
  }

  // une seule grille musicale pour tout le récit : le rythme ne se coupe jamais entre deux chapitres
  const near = (local, at) => local >= at - STEP / 2 && local < at + STEP / 2;
  function playStep(g, t) {
    const ft = g * STEP, i = sceneAt(ft), s = scenes[i], key = s.el.dataset.scene, local = ft - s.start, n = Math.round(local / STEP);
    let e = energyAt(s, local);
    const next = scenes[i + 1], rest = s.dur - local;
    // montée avant un chapitre plus intense, souffle doux à chaque changement de chapitre
    if (next && energyAt(next, 0) >= 3 && rest <= 2.2 && rest > 2.2 - STEP) riser(t, rest);
    if (next && rest <= 0.4 && rest > 0.4 - STEP) whoosh(t);
    if (i > 0 && local < STEP) noise(t, 1.6, 0.06, "highpass", 5000, fxBus);
    if (key === "decouverte") {
      const cr = $("[data-ping]", s.el);
      if (cr && near(local, +cr.dataset.ping)) { chime(t, 880, 1.3); chime(t + 0.03, 1318.5, 0.7); }
    }
    if (key === "retour") {
      const cy = $("[data-pings]", s.el), beat = cy && cy.closest(".b");
      if (beat && g % 32 === 0 && local >= beat._at + 3 && local < beat._out) chime(t, [659.25, 783.99, 880, 987.77, 1046.5][(g / 32) % 5], 0.9);
    }
    const bar = Math.floor(g / 16), st = g % 16;
    const prog = PROG[s.el.dataset.prog || SCENE_PROG[key] || "calm"], ch = CH[prog[bar % 4]];

    // ouverture : la nappe s'ouvre, un battement grave accélère jusqu'au titre
    if (e === "intro") {
      const k = Math.min(1, local / 10);
      if (st === 0 && bar % 2 === 0) ch.t.forEach((f) => osc("sawtooth", f / 2, t, Math.min(32 * STEP + 1, rest + 0.2), 0.05, padBus, { a: 1.2, cut: 300 + 1500 * k, send: 0.5 }));
      const every = k < 0.4 ? 8 : k < 0.75 ? 4 : 2;
      if (st % every === 0) osc("sine", 55, t, 0.5, 0.35 + 0.4 * k, musicBus, { glide: 38 });
      if (k > 0.55 && st % 2 === 1) hat(t, 0.25 + 0.5 * k);
      if (near(local, 7)) riser(t, 3);
      return;
    }
    // nappe d'accords (toujours présente : le son ne retombe jamais)
    if (st === 0) ch.t.forEach((f) => osc("sawtooth", f, t, Math.min(16 * STEP + 0.6, rest + 0.5), e >= 3 ? 0.055 : 0.045, padBus, { a: 0.35, cut: e >= 3 ? 1700 : e >= 2 ? 1100 : 800, send: 0.45 }));
    if (st === 0) osc("sine", ch.t[0] / 2, t, Math.min(16 * STEP + 0.4, rest + 0.5), 0.12, padBus, { a: 0.2 });
    // basse
    if (e <= 1 && st % 4 === 0) osc("triangle", ch.r * 2, t, 3.6 * STEP, 0.42, musicBus, { a: 0.01, cut: 420 });
    if (e >= 2 && st % 2 === 0) osc("sawtooth", ch.r * (st % 4 === 2 ? 4 : 2), t, 1.6 * STEP, 0.34, musicBus, { cut: e >= 3 ? 820 : 520, q: 5 });
    // batterie
    if (e <= 1) { if (st % 4 === 2) hat(t, 0.5); if (st === 0) osc("sine", 60, t, 0.35, 0.4, musicBus, { glide: 40 }); }
    if (e >= 2) {
      if (st % 4 === 0) { kick(t, st === 0 ? 1 : 0.85); pump(t); }
      if (e >= 3 && (st === 14 || (bar % 4 === 3 && st === 15))) kick(t, 0.55);
      if (e >= 3 && st % 8 === 4) snare(t);
      if (e >= 3 && bar % 4 === 3 && st >= 12) snare(t, 0.35 + (st - 12) * 0.15);
      if (e >= 3) hat(t, st % 4 === 2 ? 1 : 0.45, st % 8 === 6);
      else if (st % 2 === 0) hat(t, st % 4 === 2 ? 0.9 : 0.4);
    }
    // arpège (dès le niveau 1, plus doux)
    {
      const pat = [0, 1, 2, 1, 0, 2, 1, 2], f = ch.t[pat[st % 8]] * (st >= 8 ? 4 : 2);
      if (e >= 2 || st % 2 === 0) osc(e >= 3 ? "square" : "triangle", f, t, 1.4 * STEP, e >= 3 ? 0.045 : e >= 2 ? 0.06 : 0.035, musicBus, { cut: e >= 3 ? 3000 : 2000, send: 0.4 });
    }
    // tempête : parasites radio et coupures
    if (s.el.dataset.prog === "storm") {
      if (st === 0) noise(t, 16 * STEP, 0.05, "bandpass", 1800 + Math.random() * 1500, fxBus, 0.6);
      if (Math.random() < 0.22) { const f = 400 + Math.random() * 2400; osc("square", f, t, 0.04 + Math.random() * 0.06, 0.06, fxBus); }
      if (st === 8 && bar % 2 === 1) stutter(t);
    }
  }
  function pump(t) { padBus.gain.cancelScheduledValues(t); padBus.gain.setValueAtTime(0.35, t); padBus.gain.linearRampToValueAtTime(1, t + 0.32); }
  function whoosh(t) {
    t = Math.max(t, ac.currentTime);
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = noiseBuf; src.loop = true; f.type = "bandpass"; f.Q.value = 1.2;
    f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(3200, t + 0.35); f.frequency.exponentialRampToValueAtTime(600, t + 0.8);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2, t + 0.32); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
    src.connect(f); f.connect(g); g.connect(fxBus); src.start(t); src.stop(t + 0.9);
  }
  function stutter(t) { for (let k = 0; k < 6; k++) noise(t + k * 0.045, 0.03, 0.18, "highpass", 2500, fxBus); }
  // bruitages liés aux éléments qui apparaissent
  function sfx(kind) {
    if (!ac || !soundOn || !playing) return;
    const t = ac.currentTime + 0.01;
    if (kind === "card") { whoosh(t); osc("sine", 70, t + 0.25, 1.2, 0.7, musicBus, { glide: 30 }); }
    if (kind === "hit") { boom(t); noise(t, 1.4, 0.12, "lowpass", 3000, fxBus); chime(t + 0.02, 440, 0.6); chime(t + 0.04, 659.25, 0.45); }
    if (kind === "stamp") { kick(t, 1.2); noise(t, 0.25, 0.4, "bandpass", 900, musicBus, 0.8); }
    if (kind === "tick") osc("square", 2400 + Math.random() * 600, t, 0.012, 0.025, fxBus);
    if (kind === "blip") osc("sine", 1320, t, 0.08, 0.05, fxBus, { send: 0.3 });
    if (kind === "good") { chime(t, 880, 0.9); chime(t + 0.12, 1318.5, 0.7); }
    if (kind === "bad") { osc("sawtooth", 180, t, 0.35, 0.18, fxBus, { cut: 900, glide: 120 }); }
    if (kind === "touch") { chime(t, 659.25, 1); chime(t + 0.05, 987.77, 0.6); chime(t + 0.1, 1318.5, 0.4); }
  }
  // planification : quelques dizaines de millisecondes d'avance, sur la grille de chaque scène
  function gridAfter(ft) {
    const g = Math.ceil(ft / STEP - 1e-6);
    return g * STEP < TOTAL - 1e-6 ? g : null;
  }
  function schedule() {
    if (!ac || !soundOn || !playing) return;
    if (nextStep === null) nextStep = gridAfter(time);
    let guard = 0;
    while (nextStep !== null && guard++ < 64) {
      const ft = nextStep * STEP;
      if (ft > time + 0.16) break;
      const when = ac.currentTime + (ft - time);
      if (when > ac.currentTime - 0.02) playStep(nextStep, Math.max(when, ac.currentTime));
      nextStep = gridAfter(ft + STEP * 0.5);
    }
  }

  /* ---------- rendu à un instant donné ---------- */
  let time = 0, playing = false, current = -1, lastFrame = 0;
  const decodeEl = $("[data-decode]");
  const FIG = [".............", "..#..........", ".###.........", ".###....#.#.#", ".###.........", ".###.........", ".###....#.#.#", ".###.........", "..#..........", ".............", "#############"];
  decodeEl.innerHTML = FIG.join("").split("").map((c) => `<i class="${c === "#" ? "is-1" : ""}"></i>`).join("");
  const decodeCells = [...decodeEl.children];

  function sceneAt(t) {
    for (let i = scenes.length - 1; i >= 0; i--) if (t >= scenes[i].start) return i;
    return 0;
  }

  function activate(i, local) {
    scenes.forEach((s, k) => s.el.classList.toggle("is-active", k === i));
    const s = scenes[i];
    // le fond lent (Ken Burns) reprend là où l'on est dans la scène
    $$(".kb, .pan, .wall__row", s.el).forEach((el) => { el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; el.style.animationDelay = `-${local}s`; });
    $("[data-chap]").textContent = `${String(i).padStart(2, "0")} · ${s.title}`;
    current = i;
  }

  function render(t, jumped) {
    const i = sceneAt(t), s = scenes[i], local = t - s.start;
    if (i !== current || jumped) activate(i, local);

    s.beats.forEach((b) => {
      const on = local >= b._at && local < b._out;
      b.classList.toggle("is-out", on && b._out <= s.dur && local >= b._out - 0.7);
      if (on !== b.classList.contains("on")) {
        b.classList.toggle("on", on);
        if (on && jumped && (!playing || local - b._at > 1.2)) b.classList.add("is-past"); else b.classList.remove("is-past");
        if (on && !jumped && playing && b.dataset.sfx) sfx(b.dataset.sfx);
      }
      else if (on && jumped && !playing) b.classList.add("is-past");
    });

    // texte tapé
    $$("[data-type]", s.el).forEach((el) => {
      const beat = el.closest(".b"), speed = +(el.dataset.speed || 26);
      const n = Math.max(0, Math.floor((local - beat._at - 0.4) * speed));
      const txt = el._full.slice(0, n);
      if (el.textContent !== txt) { if (!jumped && playing && txt.length > el.textContent.length && txt.length % 2 === 0 && /\S/.test(txt.slice(-1))) sfx("tick"); el.textContent = txt; }
      el.classList.toggle("is-typing", n > 0 && n < el._full.length);
    });

    // vidéos synchronisées sur le temps du récit
    $$("[data-video]", document).forEach((v) => {
      const sc = v.closest(".sc"), mine = sc === s.el, vt = local - +v.dataset.video;
      const should = mine && playing && vt >= 0 && vt < (v.duration || 99);
      // recalage : jamais pendant un chargement en cours (sinon la vidéo se recharge en boucle et reste noire)
      if (mine && v.readyState > 0 && !v.seeking) {
        const want = Math.max(0, Math.min(vt, (v.duration || 99) - 0.05));
        const drift = Math.abs(v.currentTime - want);
        if (jumped || (!playing && drift > 0.15) || (playing && drift > 1.2 && !v.paused)) { try { v.currentTime = want; } catch (e) {} }
      }
      v.muted = !soundOn;
      if (should && v.paused) v.play().catch(() => {});
      if (!should && !v.paused) v.pause();
    });
    // la musique s'efface sous les vidéos, un peu moins sous les voix off
    const live = $$("[data-video]").filter((v) => !v.paused);
    const d = live.some((v) => v.tagName === "VIDEO") ? 0.3 : live.length ? 0.5 : 1;
    if (d !== duck) { duck = d; setLevel(); }

    // cycle 47 → 4,7 s
    const cyc = $("[data-cycle]", s.el);
    if (cyc) {
      const beat = cyc.closest(".b"), k = Math.min(1, Math.max(0, (local - beat._at - 0.8) / 3.2));
      cyc.textContent = (47 - 42.3 * (1 - Math.pow(1 - k, 3))).toFixed(1).replace(".", ",").replace(",0", "");
      cyc.closest(".b").classList.toggle("is-fast", k >= 1);
    }

    // figure du décodeur, ligne par ligne
    if (s.el.contains(decodeEl)) {
      const beat = decodeEl.closest(".b"), rows = Math.floor((local - beat._at - 0.6) / 0.42);
      if (!jumped && rows !== decodeEl._rows && rows >= 0 && rows <= 10) sfx("blip");
      decodeEl._rows = rows;
      decodeCells.forEach((c, j) => c.classList.toggle("on", Math.floor(j / 13) <= rows));
      decodeEl.classList.toggle("is-done", rows >= 11);
    }

    // message de l'équipage : les mots s'allument au fil de la lecture
    $$("[data-karaoke]", s.el).forEach((el) => {
      const beat = el.closest(".b"), k = Math.min(1, Math.max(0, (local - beat._at - 0.8) / +el.dataset.karaoke));
      const target = k * el._total;
      if (el._sync) {
        const t = local - beat._at - 0.8, S = el._sync, end = +el.dataset.karaoke;
        let i = -1; S.forEach((x, j) => { if (t >= x) i = j; });
        const nx = i + 1 < S.length ? S[i + 1] : end, p = i < 0 ? 0 : Math.min(1, (t - S[i]) / Math.max(0.5, (nx - S[i]) * 0.92));
        let now = -1;
        el._words.forEach((w, j) => { const on = w._s < i || (w._s === i && w._rel <= p * el._sent[i]); if (on) now = j; if (on !== w.classList.contains("on")) w.classList.toggle("on", on); });
        el._words.forEach((w, j) => w.classList.toggle("is-now", j === now && t < end));
      } else {
        let now = -1;
        el._words.forEach((w, j) => { const on = w._cum <= target; if (on) now = j; if (on !== w.classList.contains("on")) w.classList.toggle("on", on); });
        el._words.forEach((w, j) => w.classList.toggle("is-now", j === now && k < 1));
      }
      const wave = $("[data-wave]", s.el), talking = k > 0 && k < 1;
      wave._bars.forEach((bar, j) => {
        const h = talking ? 0.12 + 0.88 * Math.abs(Math.sin(local * 9.1 + j * 1.7) * Math.sin(local * 3.3 + j * 0.45) * Math.cos(local * 1.3 - j * 0.2)) : 0.06;
        bar.style.transform = `scaleY(${h.toFixed(3)})`;
      });
    });

    // débit qui chute (tempête)
    $$("[data-drop]", s.el).forEach((el) => {
      const [from, to] = el.dataset.drop.split(":").map(Number), beat = el.closest(".b");
      const k = Math.min(1, Math.max(0, (local - beat._at - 0.8) / 2.6)), ease = 1 - Math.pow(1 - k, 3);
      const v = Math.round(from + (to - from) * ease) + (k > 0 && k < 1 ? Math.round(Math.random() * 6 - 3) : 0);
      if (el.textContent !== String(v)) { el.textContent = v; if (!jumped && playing && k < 1) sfx("tick"); }
      const bar = $("[data-drop-bar]", beat); if (bar) bar.style.transform = `scaleX(${(from + (to - from) * ease) / 100})`;
    });
    // site en direct : chargé seulement pendant son chapitre
    $$("iframe[data-src]").forEach((f) => {
      const fb = f.closest(".b"), want = f.closest(".sc") === s.el && local > fb._at - 4 && local < fb._out + 1;
      const cur = f.getAttribute("src");
      if (want && (!cur || cur === "about:blank")) f.setAttribute("src", f.dataset.src);
      if (!want && cur && cur !== "about:blank" && !body.classList.contains("is-exploring")) f.setAttribute("src", "about:blank");
    });
    // quiz : sans réponse, la bonne réponse s'affiche à la fin de la question
    $$("[data-quiz]", s.el).forEach((q) => {
      const beat = q.closest(".b");
      if (local < beat._at + 0.5) resetQuiz(q);
      else if (!q.classList.contains("is-answered") && local > beat._out - (+q.dataset.read || 5.6)) answerQuiz(q, null);
    });

    // compteurs
    $$("[data-count]", s.el).forEach((el) => {
      const beat = el.closest(".b"), k = Math.min(1, Math.max(0, (local - beat._at - 0.6) / 1.8));
      el.textContent = Math.round(+el.dataset.count * (1 - Math.pow(1 - k, 3)));
    });

    // progression
    segs.forEach((g, k) => {
      const p = k < i ? 1 : k > i ? 0 : local / s.dur;
      g.firstElementChild.style.transform = `scaleX(${p})`;
      g.classList.toggle("is-current", k === i);
    });
    bar.setAttribute("aria-valuenow", Math.round((t / TOTAL) * 100));
    $("[data-now]").textContent = fmt(t);
  }

  function frame(now) {
    if (!playing) return;
    const dt = Math.min(0.25, (now - lastFrame) / 1000); lastFrame = now;
    time = Math.min(TOTAL, time + dt);
    render(time);
    schedule();
    if (time >= TOTAL) { pause(); body.classList.add("is-end"); return; }
    requestAnimationFrame(frame);
  }

  function play() {
    if (time >= TOTAL) seek(0);
    playing = true; body.classList.remove("is-paused", "is-end");
    $("[data-play]").setAttribute("aria-label", "Pause");
    nextStep = null; lastFrame = performance.now(); requestAnimationFrame(frame);
    if (ac && ac.state === "suspended") ac.resume();
    setLevel(); render(time);
  }
  function pause() {
    playing = false; body.classList.add("is-paused");
    $("[data-play]").setAttribute("aria-label", "Lecture");
    setLevel(); render(time);
  }
  function seek(t) {
    time = Math.max(0, Math.min(TOTAL - 0.01, t));
    nextStep = null; body.classList.remove("is-end");
    body.classList.add("is-jump");
    requestAnimationFrame(() => requestAnimationFrame(() => body.classList.remove("is-jump")));
    render(time, true);
  }
  const chapter = (d) => {
    const i = sceneAt(time), local = time - scenes[i].start;
    const target = d < 0 && local > 2.5 ? i : Math.max(0, Math.min(scenes.length - 1, i + d));
    seek(scenes[target].start + 0.01);
  };

  /* ---------- moments interactifs ---------- */
  const LABEL = { vrai: "Vrai", faux: "Faux", trompeur: "Trompeur" };
  const score = new Map();
  const quizTotal = $$("[data-quiz]").length;
  function showScore() {
    const n = score.size, ok = [...score.values()].filter(Boolean).length, chip = $("[data-score]"), end = $("[data-score-end]");
    chip.hidden = n === 0; end.hidden = n === 0;
    chip.textContent = `Vrai ou faux · ${ok}/${n} juste${ok > 1 ? "s" : ""}`;
    end.textContent = `Vous avez démêlé ${ok} rumeur${ok > 1 ? "s" : ""} sur ${quizTotal}. Notre cellule les a toutes vérifiées, sources à l'appui.`;
    chip.classList.remove("is-bump"); void chip.offsetWidth; chip.classList.add("is-bump");
  }
  function resetQuiz(q) {
    if (!q.classList.contains("is-answered")) return;
    q.classList.remove("is-answered", "is-good", "is-bad"); $$(".quiz__btn", q).forEach((b) => { b.classList.remove("is-picked"); b.disabled = false; });
    $("[data-quiz-res]", q).textContent = ""; $("[data-quiz-stamp]", q).textContent = "";
  }
  function answerQuiz(q, pick) {
    if (q.classList.contains("is-answered")) return;
    const good = q.dataset.correct, right = pick === good;
    q.classList.add("is-answered", pick ? (right ? "is-good" : "is-bad") : "is-shown");
    $$(".quiz__btn", q).forEach((b) => { b.disabled = true; b.classList.toggle("is-picked", b.dataset.answer === pick); b.classList.toggle("is-correct", b.dataset.answer === good); });
    $("[data-quiz-stamp]", q).textContent = LABEL[good];
    const lead = pick ? (right ? "Bien vu ! " : "Pas tout à fait. ") : "";
    $("[data-quiz-res]", q).textContent = lead + q.dataset.res;
    if (pick) { score.set(q, right); showScore(); sfx(right ? "good" : "bad"); } else sfx("stamp");
    if (pick) {
      // on avance jusqu'au moment où l'explication reste affichée le temps de la lire
      const beat = q.closest(".b"), sc = scenes.find((x) => x.el.contains(q)), read = +q.dataset.read || 5.6;
      setTimeout(() => { if (sceneAt(time) === scenes.indexOf(sc) && time - sc.start < beat._out - read) seek(sc.start + beat._out - read); }, 900);
    }
  }
  $$("[data-quiz] .quiz__btn").forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); answerQuiz(b.closest("[data-quiz]"), b.dataset.answer); poke(); }));

  // le cristal répond au toucher
  $$("[data-touch]").forEach((svg) => svg.addEventListener("click", (e) => {
    e.stopPropagation();
    const c = svg.closest(".crystal"); c.classList.remove("is-touched"); void c.offsetWidth; c.classList.add("is-touched");
    initAudio(); if (ac && ac.state === "suspended") ac.resume();
    if (ac && soundOn) { const was = playing; playing = true; sfx("touch"); playing = was; }
  }));

  // explorer le site en mode tempête : le récit se met en pause
  let wasPlaying = false, exploring = null;
  function explore(btn) {
    if (btn) {
      const browser = btn.closest(".b").querySelector("[data-browser]"), f = browser.querySelector("iframe");
      wasPlaying = playing; pause(); exploring = browser;
      if (!f.getAttribute("src") || f.getAttribute("src") === "about:blank") f.setAttribute("src", f.dataset.src);
      f.tabIndex = 0; browser.classList.add("is-open"); body.classList.add("is-exploring");
      setTimeout(() => browser.querySelector("[data-explore-close]").focus(), 50);
    } else if (exploring) {
      exploring.classList.remove("is-open"); exploring.querySelector("iframe").tabIndex = -1; exploring = null;
      body.classList.remove("is-exploring"); if (wasPlaying) play(); poke();
    }
  }
  $$("[data-explore]").forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); explore(b); }));
  $$("[data-explore-close]").forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); explore(null); }));

  // parallaxe légère
  document.addEventListener("pointermove", (e) => {
    if (reduce) return;
    const st = $("[data-stage]").style;
    st.setProperty("--mx", ((e.clientX / innerWidth) - 0.5).toFixed(3));
    st.setProperty("--my", ((e.clientY / innerHeight) - 0.5).toFixed(3));
  }, { passive: true });

  /* ---------- commandes ---------- */
  function start(withSound) {
    soundOn = withSound;
    $("[data-sound]").setAttribute("aria-pressed", String(soundOn));
    initAudio();
    body.classList.remove("is-intro");
    seek(0); play(); poke();
  }
  $$("[data-start]").forEach((b) => b.addEventListener("click", () => start(b.dataset.start === "sound")));
  $("[data-play]").addEventListener("click", () => (playing ? pause() : play()));
  $("[data-prev]").addEventListener("click", () => chapter(-1));
  $("[data-next]").addEventListener("click", () => chapter(1));
  $("[data-replay]").addEventListener("click", () => { seek(0); play(); });
  $("[data-sound]").addEventListener("click", (e) => {
    soundOn = !soundOn; nextStep = null; e.currentTarget.setAttribute("aria-pressed", String(soundOn));
    initAudio(); if (ac && ac.state === "suspended") ac.resume();
    setLevel(); render(time);
  });
  const fsBtn = $("[data-fs]");
  if (!document.fullscreenEnabled) fsBtn.hidden = true;
  fsBtn.addEventListener("click", () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {})));

  document.addEventListener("keydown", (e) => {
    if (body.classList.contains("is-intro")) return;
    if (body.classList.contains("is-exploring")) { if (e.key === "Escape") explore(null); return; }
    // la barre de progression ne réagit pas à Espace (sinon elle se « reclique ») : Espace = lecture / pause partout
    if (e.target.closest("button, a") && !e.target.closest("[data-bar]") && (e.key === " " || e.key === "Enter")) return;
    if (e.key === " " || e.key === "k") { e.preventDefault(); playing ? pause() : play(); }
    const inBar = e.target.closest && e.target.closest("[data-bar]");
    if (e.key === "ArrowRight" && !inBar) chapter(1);
    if (e.key === "ArrowLeft" && !inBar) chapter(-1);
    if (e.key === "m") $("[data-sound]").click();
    if (e.key === "f") fsBtn.click();
    poke();
  });
  // un clic sur l'image met en pause / relance
  $("[data-stage]").addEventListener("click", (e) => {
    if (body.classList.contains("is-intro") || e.target.closest("a, button")) return;
    playing ? pause() : play(); poke();
  });

  // les commandes s'effacent pendant la lecture
  let idle;
  function poke() {
    body.classList.add("is-awake");
    clearTimeout(idle);
    idle = setTimeout(() => { if (playing) body.classList.remove("is-awake"); }, 2600);
  }
  ["mousemove", "touchstart", "focusin"].forEach((ev) => document.addEventListener(ev, poke, { passive: true }));

  // onglet en arrière-plan : on met en pause
  document.addEventListener("visibilitychange", () => { if (document.hidden && playing) pause(); });

  // préchargement des vidéos dès l'arrivée
  $$("[data-video]").forEach((v) => { v.muted = true; v.load(); });

  if (reduce) body.classList.add("is-reduced");
  render(0, true);
})();
