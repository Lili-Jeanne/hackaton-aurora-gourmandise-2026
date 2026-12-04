(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // webgl hero
  const hero = document.querySelector(".hero");
  const canvas = document.querySelector(".hero__canvas");
  const gl = canvas && canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });

  if (gl) {
    hero.classList.add("has-webgl");

    const vert = `
      attribute vec2 a;
      void main(){ gl_Position = vec4(a, 0.0, 1.0); }`;

    const frag = `
      precision highp float;
      uniform vec2  uRes;
      uniform float uTime;
      uniform vec2  uMouse;
      uniform vec2  uCenter;
      uniform float uRadius;
      uniform float uStorm;

      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                   mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
      }
      float fbm(vec2 p){
        float v = 0.0, a = 0.5;
        for (int i = 0; i < 5; i++){ v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
        return v;
      }

      vec3 palette(float h){
        vec3 black = vec3(0.106, 0.004, 0.008);
        vec3 ember = vec3(0.36, 0.027, 0.027);
        vec3 red   = vec3(0.933, 0.082, 0.082);
        vec3 orange= vec3(1.00, 0.671, 0.231);
        vec3 cream = vec3(0.961, 0.957, 0.875);
        vec3 c = mix(black, ember, smoothstep(0.05, 0.30, h));
        c = mix(c, red,    smoothstep(0.28, 0.52, h));
        c = mix(c, orange, smoothstep(0.50, 0.74, h));
        c = mix(c, cream,  smoothstep(0.78, 1.05, h));
        return c;
      }

      void main(){
        vec2 uv = gl_FragCoord.xy / uRes;
        vec2 p  = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;

        // tempête solaire : bandes horizontales décalées par à-coups
        float tick = floor(uTime * 9.0);
        float band = floor(uv.y * 46.0);
        float jump = hash(vec2(band, tick));
        p.x += uStorm * step(0.88, jump) * (jump - 0.88) * 2.2;
        float T = uTime * 0.05;

        // fond
        vec2 mp = p + uMouse * 0.04;
        vec2 q = vec2(fbm(mp * 1.5 + T), fbm(mp * 1.5 - T + 5.2));
        vec2 r = vec2(fbm(mp * 1.3 + 2.2 * q + vec2(1.7, 9.2) + T * 1.4),
                      fbm(mp * 1.3 + 2.2 * q + vec2(8.3, 2.8) - T * 0.9));
        float f = fbm(mp * 1.1 + 2.6 * r);

        float heat = f * 1.25 - 0.42;
        heat += (0.45 - uv.y) * 0.75;
        heat += (0.35 - uv.x) * 0.25;

        // éclipse
        vec2 c = uCenter + uMouse * 0.015;
        vec2 dv = p - c;
        float d = length(dv);
        float R = uRadius;
        float ang = atan(dv.y, dv.x);
        float flick = fbm(vec2(ang * 3.0, d * 6.0 - uTime * 0.25)) ;
        float corona = exp(-max(d - R, 0.0) * (7.0 - flick * 3.5));
        float rim = exp(-pow((d - R) * 55.0, 2.0));
        float side = 0.65 + 0.35 * dot(normalize(dv + 1e-5), normalize(vec2(-0.4, 1.0)));
        heat += corona * 0.95 * side + rim * 1.2 * side;

        vec3 col = palette(heat);

        float disk = smoothstep(R + 0.002, R - 0.004, d);
        col = mix(col, vec3(0.07, 0.0, 0.004), disk);

        // voile bleu
        float haze = smoothstep(0.62, 1.0, uv.y) * (1.0 - smoothstep(0.35, 0.9, heat)) * (1.0 - disk);
        col = mix(col, vec3(0.141, 0.361, 0.796) * 0.55, haze * 0.45);

        float vig = smoothstep(1.25, 0.25, length(p * vec2(0.85, 1.0)));
        col *= mix(0.55, 1.0, vig);
        col += (hash(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) * 0.07;

        // tempête : lignes de bruit, canal rouge décalé, baisses de signal
        float line = step(0.975, hash(vec2(floor(gl_FragCoord.y * 0.6), tick)));
        col += uStorm * line * vec3(0.35, 0.3, 0.25);
        col.r += uStorm * step(0.88, jump) * 0.18;
        col *= 1.0 - uStorm * 0.35 * step(0.93, hash(vec2(tick, 3.1)));

        gl_FragColor = vec4(col, 1.0);
      }`;

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
      return s;
    };
    const vs = compile(gl.VERTEX_SHADER, vert);
    const fs = compile(gl.FRAGMENT_SHADER, frag);
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);

    if (!vs || !fs || !gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      hero.classList.remove("has-webgl");
    } else {
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "a");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      const u = {
        res: gl.getUniformLocation(prog, "uRes"),
        time: gl.getUniformLocation(prog, "uTime"),
        mouse: gl.getUniformLocation(prog, "uMouse"),
        center: gl.getUniformLocation(prog, "uCenter"),
        radius: gl.getUniformLocation(prog, "uRadius"),
        storm: gl.getUniformLocation(prog, "uStorm"),
      };

      const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
      const resize = () => {
        const scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.6;
        const w = hero.clientWidth, h = hero.clientHeight;
        canvas.width = Math.round(w * scale);
        canvas.height = Math.round(h * scale);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(u.res, canvas.width, canvas.height);

        const aspect = w / h;
        if (aspect > 1.05) {
          // desktop
          gl.uniform2f(u.center, 0.22 * aspect, 0.10);
          gl.uniform1f(u.radius, 0.19);
        } else {
          // mobile
          const heroTop = hero.getBoundingClientRect().top;
          const topBottom = hero.querySelector(".hero__top").getBoundingClientRect().bottom - heroTop;
          const contentTop = hero.querySelector(".hero__content").offsetTop;
          const free = Math.max(contentTop - topBottom, 80);
          const yMid = topBottom + free / 2;
          const rPx = Math.min(free * 0.36, w * 0.3);
          gl.uniform2f(u.center, 0.0, (h / 2 - yMid) / h);
          gl.uniform1f(u.radius, rPx / h);
        }
        if (reduceMotion) draw(20);
      };

      const draw = (t) => {
        mouse.x += (mouse.tx - mouse.x) * 0.04;
        mouse.y += (mouse.ty - mouse.y) * 0.04;
        gl.uniform1f(u.time, t);
        gl.uniform2f(u.mouse, mouse.x, mouse.y);
        gl.uniform1f(u.storm, document.documentElement.classList.contains("is-degraded") ? 1 : 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };

      let visible = true, raf = 0;
      const start = performance.now();
      const loop = (now) => {
        draw((now - start) / 1000 + 20);
        raf = visible ? requestAnimationFrame(loop) : 0;
      };

      window.addEventListener("resize", resize);
      resize();

      if (reduceMotion) {
        draw(20);
        document.addEventListener("stormchange", () => draw(20));
      } else {
        window.addEventListener("pointermove", (e) => {
          mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
          mouse.ty = -(e.clientY / window.innerHeight - 0.5) * 2;
        }, { passive: true });

        new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting && !document.hidden;
          if (visible && !raf) raf = requestAnimationFrame(loop);
        }).observe(hero);
        document.addEventListener("visibilitychange", () => {
          visible = !document.hidden;
          if (visible && !raf) raf = requestAnimationFrame(loop);
        });
        raf = requestAnimationFrame(loop);
      }
    }
  }

  // header au scroll
  const header = document.querySelector(".header");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 40);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // menu mobile
  const burger = document.querySelector(".burger");
  const nav = document.getElementById("nav");
  const setMenu = (open) => {
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    nav.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  };
  burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  // lien actif dans la nav
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const sections = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  const activeObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + entry.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => activeObserver.observe(s));

  // retour en haut
  document.querySelectorAll('a[href="#top"]').forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    history.replaceState(null, "", location.pathname + location.search);
  }));

  // galerie + lightbox (images et affiches de l'équipage)
  const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const shotMeta = (b) => {
    const parts = [b.dataset.date, b.dataset.astronaute].filter(Boolean).map(esc);
    return b.dataset.lieu ? [`<b>${esc(b.dataset.lieu)}</b>`, ...parts].join(" · ") : "Légende à venir";
  };
  const crewMeta = (b) => {
    const li = b.closest(".crew__member");
    return `<b>${esc(li.querySelector(".crew__name").textContent)}</b> · ${esc(li.querySelector(".crew__role").textContent)}`;
  };
  const shots = [...document.querySelectorAll(".shot__btn")].filter((b) => b.dataset.src);
  const posters = [...document.querySelectorAll(".crew__frame[data-src]")];

  shots.forEach((b) => {
    b.closest(".shot").querySelector(".shot__meta").innerHTML = shotMeta(b);
    b.setAttribute("aria-label", `Agrandir l'image : ${b.dataset.lieu || b.querySelector("img").alt}`);
  });
  posters.forEach((b) => b.setAttribute("aria-label", `Voir l'affiche de ${b.dataset.cap}`));

  const lb = document.querySelector(".lightbox");
  if (lb && typeof lb.showModal === "function") {
    const img = lb.querySelector(".lightbox__img");
    const count = lb.querySelector(".lightbox__count");
    const meta = lb.querySelector(".lightbox__meta");
    const nav = lb.querySelectorAll(".lightbox__prev, .lightbox__next");
    let group = [], metaOf = shotMeta, current = 0;

    const show = (i) => {
      current = (i + group.length) % group.length;
      const b = group[current];
      img.src = b.dataset.src;
      img.alt = b.querySelector("img")?.alt || "";
      count.textContent = `${String(current + 1).padStart(2, "0")} / ${String(group.length).padStart(2, "0")}`;
      meta.innerHTML = metaOf(b);
      [current + 1, current - 1].forEach((n) => { new Image().src = group[(n + group.length) % group.length].dataset.src; });
    };
    const bind = (list, fn) => list.forEach((b, i) => b.addEventListener("click", () => {
      group = list; metaOf = fn;
      nav.forEach((n) => (n.hidden = list.length < 2));
      show(i);
      lb.showModal();
      document.body.style.overflow = "hidden";
    }));
    bind(shots, shotMeta);
    bind(posters, crewMeta);

    lb.addEventListener("close", () => {
      document.body.style.overflow = "";
      group[current]?.focus();
    });
    lb.querySelector(".lightbox__close").addEventListener("click", () => lb.close());
    lb.querySelector(".lightbox__prev").addEventListener("click", () => show(current - 1));
    lb.querySelector(".lightbox__next").addEventListener("click", () => show(current + 1));
    lb.addEventListener("click", (e) => { if (e.target === lb || e.target.classList.contains("lightbox__figure")) lb.close(); });
    lb.addEventListener("keydown", (e) => {
      if (group.length < 2) return;
      if (e.key === "ArrowRight") show(current + 1);
      if (e.key === "ArrowLeft") show(current - 1);
    });

    let x0 = null;
    lb.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", (e) => {
      if (x0 === null || group.length < 2) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }

  /* ---------- MODE DÉGRADÉ : TEMPÊTE SOLAIRE (EVT04-C) ---------- */
  const root = document.documentElement;
  const toggle = document.querySelector("[data-storm-toggle]");
  const alertState = document.querySelector("[data-alert-state]");
  const alertDetail = document.querySelector("[data-alert-detail]");
  const linkStatus = document.querySelector("[data-link-status] span");
  const GLYPHS = "▓▒░█#%&@$*/\\<>=_";
  let stormTimers = [];

  const textNodes = () => {
    const out = [];
    const walk = document.createTreeWalker(document.getElementById("contenu"), NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.data.trim().length > 12 && !n.parentElement.closest("script, button, [data-clock], .lightbox") ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
    });
    while (walk.nextNode()) out.push(walk.currentNode);
    return out;
  };

  // texte corrompu : quelques caractères remplacés un instant, puis restaurés
  const corrupt = (nodes) => {
    const visible = nodes.filter((n) => {
      const r = n.parentElement.getBoundingClientRect();
      return r.bottom > 0 && r.top < innerHeight;
    });
    const node = visible[Math.floor(Math.random() * visible.length)];
    if (!node || node.__corrupt) return;
    const original = node.data;
    const chars = [...original];
    const n = 2 + Math.floor(Math.random() * Math.min(7, chars.length / 6));
    for (let k = 0; k < n; k++) {
      const i = Math.floor(Math.random() * chars.length);
      if (chars[i].trim()) chars[i] = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    }
    node.__corrupt = true;
    node.data = chars.join("");
    setTimeout(() => { node.data = original; node.__corrupt = false; }, 120 + Math.random() * 220);
  };

  // éléments du mode dégradé injectés une fois
  const NOISE = ["Signal faible", "Flux instable", "Paquets perdus", "Retransmission…", "Débit 10 %", "Trames corrompues", "Liaison partielle"];
  document.querySelectorAll("#contenu .label").forEach((l, i) => { l.dataset.noise = NOISE[i % NOISE.length]; });
  const frames = [...document.querySelectorAll(".shot__btn, .crew__frame")];
  frames.forEach((f) => f.insertAdjacentHTML("beforeend", '<span class="nosig" aria-hidden="true"><span>Signal perdu</span></span>'));
  const partial = document.querySelector(".shot:nth-child(3) .shot__btn");
  if (partial) partial.insertAdjacentHTML("beforeend", '<span class="partial" aria-hidden="true"><span>Réception partielle · <b data-recv>62</b>&nbsp;%</span></span>');

  const log = document.createElement("div");
  log.className = "storm-log";
  log.setAttribute("aria-hidden", "true");
  log.innerHTML = '<p class="storm-log__head">Journal de transmission</p><ol></ol>';
  document.body.appendChild(log);
  const LOG = [
    "Tempête solaire classe M4 détectée",
    "Protocole COM-DEGRAD activé",
    "Débit réduit à 10 % · mode économie de bande passante",
    "Paquet #4471 perdu · retransmission",
    "Flux de protons élevé · blindage activé",
    "Antenne grand gain : réalignement",
    "Liaison montante coupée 3,2 s",
    "Correction d'erreurs : 38 % des trames",
    "Bascule sur l'antenne de secours",
    "Image Kepler-452c : réception partielle",
    "N. Davis : « Je tiens la liaison comme je peux. »",
    "Synchronisation horloge de bord perdue",
    "Paquet #4502 corrompu · rejeté",
    "E. Ripley : « Équipage à l'abri, on attend que ça passe. »",
  ];
  let logIdx = 0;
  const pushLog = () => {
    const li = document.createElement("li");
    li.innerHTML = `<time>${new Date().toISOString().slice(11, 19)}</time> ${LOG[logIdx++ % LOG.length]}`;
    const ol = log.querySelector("ol");
    ol.appendChild(li);
    while (ol.children.length > 3) ol.firstElementChild.remove();
  };

  // chaque section « se reconnecte » la première fois qu'elle apparaît
  const synced = new WeakSet();
  const syncIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting || synced.has(e.target) || !root.classList.contains("is-degraded") || reduceMotion) return;
      synced.add(e.target);
      e.target.classList.add("is-syncing");
      setTimeout(() => e.target.classList.remove("is-syncing"), 750);
    });
  }, { threshold: 0.2 });
  document.querySelectorAll("#contenu > section:not(.hero)").forEach((s) => syncIO.observe(s));

  const startStorm = () => {
    if (reduceMotion) return;
    const nodes = textNodes();
    stormTimers.push(setInterval(() => corrupt(nodes), 450));
    stormTimers.push(setInterval(() => {
      document.querySelector("[data-signal]").textContent = 7 + Math.floor(Math.random() * 7);
    }, 1400));
    const tear = () => {
      root.classList.add("is-tearing");
      setTimeout(() => root.classList.remove("is-tearing"), 200);
      stormTimers.push(setTimeout(tear, 5000 + Math.random() * 7000));
    };
    stormTimers.push(setTimeout(tear, 2500));

    // coupures de signal sur les images visibles
    const cut = () => {
      const vis = frames.filter((f) => { const r = f.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; });
      const f = vis[Math.floor(Math.random() * vis.length)];
      if (f) { f.classList.add("is-nosignal"); setTimeout(() => f.classList.remove("is-nosignal"), 700 + Math.random() * 600); }
      stormTimers.push(setTimeout(cut, 2500 + Math.random() * 3500));
    };
    stormTimers.push(setTimeout(cut, 1800));

    // journal de transmission + réception partielle qui hésite
    pushLog();
    const nextLog = () => { pushLog(); stormTimers.push(setTimeout(nextLog, 2600 + Math.random() * 2400)); };
    stormTimers.push(setTimeout(nextLog, 2200));
    stormTimers.push(setInterval(() => {
      const r = document.querySelector("[data-recv]");
      if (r) r.textContent = 55 + Math.floor(Math.random() * 14);
    }, 1700));
  };
  const stopStorm = () => {
    stormTimers.forEach((t) => { clearInterval(t); clearTimeout(t); });
    stormTimers = [];
    root.classList.remove("is-tearing");
    frames.forEach((f) => f.classList.remove("is-nosignal"));
  };

  const setStorm = (on, save) => {
    root.classList.toggle("is-degraded", on);
    toggle.setAttribute("aria-pressed", String(on));
    toggle.textContent = on ? "Rétablir la liaison" : "Simuler la tempête";
    alertState.textContent = on ? "Alerte tempête solaire" : "Liaison nominale";
    alertDetail.innerHTML = on
      ? 'Tempête classe M4 · COM-DEGRAD · Débit <span data-signal>10</span>&nbsp;%'
      : "Communications Terre · Odyssey IV rétablies · Débit 100&nbsp;%";
    if (linkStatus) linkStatus.textContent = on ? "Liaison Odyssey IV instable" : "Liaison Odyssey IV active";
    if (save) try { sessionStorage.setItem("aurora-tempete", on ? "1" : "0"); } catch (e) {}
    stopStorm();
    if (on) startStorm();
    document.dispatchEvent(new Event("stormchange"));
  };
  if (toggle) { // pas de simulation de tempête sur les pages sans bouton (centre de crise)
    toggle.addEventListener("click", () => setStorm(!root.classList.contains("is-degraded"), true));
    setStorm(root.classList.contains("is-degraded"));
  }

  // horloge utc
  const clock = document.querySelector("[data-clock]");
  if (clock) {
    const tick = () => { clock.textContent = new Date().toISOString().slice(11, 19); };
    tick();
    setInterval(tick, 1000);
  }

  // apparitions au scroll
  const reveals = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const siblings = [...entry.target.parentElement.children].filter((n) => n.classList.contains("reveal"));
        entry.target.style.transitionDelay = `${Math.min(siblings.indexOf(entry.target), 4) * 90}ms`;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -5% 0px" });
    reveals.forEach((el) => io.observe(el));
  }
})();
