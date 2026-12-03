// Open360 – Interaktionen & Animationen
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const fmt = new Intl.NumberFormat("de-DE");
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ------------------------------------------------------------------
     1. Überschriften zerlegen (Wörter im Hero, Zeilen in h2)
     ------------------------------------------------------------------ */
  const hero = $(".hero-title");
  if (hero && !reduced) {
    let i = 0;
    const wrapWords = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) return frag.append(" ");
            const w = document.createElement("span");
            w.className = "w";
            const inner = document.createElement("span");
            inner.style.setProperty("--i", i++);
            inner.textContent = part;
            w.append(inner);
            frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeName === "EM") {
          wrapWords(n);
        }
      });
    };
    wrapWords(hero);
  }

  $$("h2").forEach((h) => {
    if (reduced) return;
    const parts = h.innerHTML.split(/<br\s*\/?>/i);
    h.innerHTML = parts
      .map((p, i) => `<span class="ln"><span style="--l:${i}">${p.trim()}</span></span>`)
      .join("");
    h.classList.add("lines");
  });

  /* ------------------------------------------------------------------
     2. Einblenden beim Scrollen
     ------------------------------------------------------------------ */
  const revealSel = [
    ".block-head .label", ".block-lede", ".app-tabs", ".panels", ".principles article",
    ".detail", ".ticks", ".school-copy .btn", ".plan", ".plan-labels", ".faq details",
    ".faq-head p", ".platforms", ".closer-row", ".foot-cols", ".billing", ".fine.center",
  ];
  const revealEls = $$(revealSel.join(","));
  const inSel = [
    "h2.lines", ".hero-app", ".principles", ".photo", ".devices-scene", ".school-visual",
    ".assignment", ".foot-mark",
  ];
  const inEls = $$(inSel.join(","));

  if (reduced || !("IntersectionObserver" in window)) {
    inEls.forEach((el) => el.classList.add("in"));
  } else {
    revealEls.forEach((el) => {
      el.classList.add("reveal");
      const sibs = [...el.parentElement.children].filter((c) => c.matches(revealSel.join(",")));
      el.style.setProperty("--rd", `${Math.max(0, sibs.indexOf(el)) * 90}ms`);
    });
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        e.target.dispatchEvent(new CustomEvent("enter"));
        io.unobserve(e.target);
      }),
      { threshold: 0.18, rootMargin: "0px 0px -6% 0px" }
    );
    [...revealEls, ...inEls].forEach((el) => io.observe(el));
  }

  /* ------------------------------------------------------------------
     3. Zahlen hochzählen
     ------------------------------------------------------------------ */
  function countUp(el, dur = 1400) {
    const target = Number(el.dataset.count);
    if (reduced) { el.textContent = fmt.format(target); return; }
    const t0 = performance.now();
    const step = (t) => {
      const p = clamp((t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt.format(Math.round(target * e));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const countIO = "IntersectionObserver" in window && new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting && !e.target.closest(".panel")) { countUp(e.target); countIO.unobserve(e.target); }
    });
  }, { threshold: 0.6 });
  $$("[data-count]").forEach((el) => countIO && countIO.observe(el));

  /* ------------------------------------------------------------------
     4. Kopfzeile: Linie, Fortschritt, Ein-/Ausblenden, aktiver Link
     ------------------------------------------------------------------ */
  const top = $(".top");
  const bar = $(".progress");
  const menu = $("#menu");
  const burger = $("#burger");
  let lastY = scrollY;

  /* ------------------------------------------------------------------
     5. Scroll-Effekte (ein gemeinsamer rAF-Loop)
     ------------------------------------------------------------------ */
  const heroApp = $(".hero-app");
  const devices = $$("[data-depth]");
  const scene = $("#devices");
  const parallaxImgs = $$("[data-parallax]");
  const ring = $("#closerRing");
  let ticking = false;
  let mouseX = 0, mouseY = 0;

  function onFrame() {
    ticking = false;
    const y = scrollY;
    const vh = innerHeight;
    const max = document.documentElement.scrollHeight - vh;

    bar && bar.style.setProperty("--p", clamp(y / max));
    top.classList.toggle("lined", y > 10);
    const goingDown = y > lastY;
    top.classList.toggle("away", goingDown && y > 600 && !menu.classList.contains("open"));
    lastY = y;

    if (reduced) return;

    // Hero-Fenster richtet sich beim Scrollen auf
    if (heroApp && innerWidth > 700) {
      const r = heroApp.getBoundingClientRect();
      const p = clamp(1 - (r.top - vh * 0.12) / (vh * 0.62));
      heroApp.style.transform =
        `perspective(2000px) rotateX(${(1 - p) * 14}deg) scale(${0.9 + p * 0.1}) translateY(${(1 - p) * 30}px)`;
    }

    // Geräte: Tiefenwirkung
    if (scene && innerWidth > 700) {
      const r = scene.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const c = r.top + r.height / 2 - vh / 2;
        devices.forEach((d) => {
          const k = Number(d.dataset.depth);
          d.style.transform = `translate3d(${mouseX * k * 260}px, ${c * k * 1.4 + mouseY * k * 160}px, 0)`;
        });
      }
    }

    // Fotos: Parallaxe
    parallaxImgs.forEach((img) => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const c = (r.top + r.height / 2 - vh / 2) / vh;
      img.style.setProperty("--py", `${c * -40}px`);
    });

    // Abschluss-Ring dreht sich
    if (ring) ring.style.transform = `rotate(${y * 0.06}deg)`;
  }
  const requestFrame = () => { if (!ticking) { ticking = true; requestAnimationFrame(onFrame); } };
  addEventListener("scroll", requestFrame, { passive: true });
  addEventListener("resize", requestFrame);
  scene && scene.addEventListener("pointermove", (e) => {
    const r = scene.getBoundingClientRect();
    mouseX = (e.clientX - r.left) / r.width - 0.5;
    mouseY = (e.clientY - r.top) / r.height - 0.5;
    requestFrame();
  });
  scene && scene.addEventListener("pointerleave", () => { mouseX = mouseY = 0; requestFrame(); });
  onFrame();

  // Menü (mobil)
  burger.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
  });
  $$("a", menu).forEach((a) => a.addEventListener("click", () => {
    menu.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
  }));

  // Aktiver Menüpunkt
  const links = $$('a[href^="#"]', menu).filter((a) => a.getAttribute("href").length > 1);
  const secIO = "IntersectionObserver" in window && new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${e.target.id}`));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  links.forEach((a) => { const s = $(a.getAttribute("href")); s && secIO && secIO.observe(s); });

  /* ------------------------------------------------------------------
     6. Hero: Jonas tippt live mit
     ------------------------------------------------------------------ */
  const typed = $("#typed");
  const caret = $(".hero-app .caret");
  const wc = $("#wc");
  let words = 1284;
  const sentences = [
    " sich die Wünsche zwischen den Jahrgängen kaum unterscheiden.",
    " vor allem die Oberstufe die Vorbestellung nutzen würde.",
    " vegetarische Gerichte oft schon um 12:15 Uhr ausverkauft sind.",
  ];
  async function typeLoop() {
    let s = 0;
    for (;;) {
      const text = sentences[s % sentences.length];
      caret.classList.add("typing");
      for (const ch of text) {
        typed.textContent += ch;
        if (ch === " ") wc.textContent = fmt.format(++words);
        await sleep(ch === "," || ch === "." ? 260 : 38 + Math.random() * 70);
      }
      caret.classList.remove("typing");
      await sleep(3200);
      caret.classList.add("typing");
      while (typed.textContent.length) {
        const cut = typed.textContent.slice(-1);
        typed.textContent = typed.textContent.slice(0, -1);
        if (cut === " ") wc.textContent = fmt.format(--words);
        await sleep(16);
      }
      caret.classList.remove("typing");
      await sleep(700);
      s++;
    }
  }
  if (typed && heroApp) {
    if (reduced) typed.textContent = sentences[0];
    else heroApp.addEventListener("enter", () => setTimeout(typeLoop, 1200), { once: true });
  }

  /* ------------------------------------------------------------------
     7. Programme: Tabs mit Auto-Weiter
     ------------------------------------------------------------------ */
  const showcase = $(".showcase");
  const tabs = $$(".app-tab");
  const panels = $$(".panel");
  function select(app, focus = false) {
    tabs.forEach((t) => {
      const on = t.dataset.app === app;
      t.classList.toggle("on", on);
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
      // Fortschrittsbalken neu starten
      const i = $(".t-progress i", t);
      i.style.animation = "none"; void i.offsetWidth; i.style.animation = "";
    });
    panels.forEach((p) => {
      const on = p.id === `p-${app}`;
      p.classList.toggle("on", on);
      p.hidden = !on;
      if (on) $$("[data-count]", p).forEach((el) => countUp(el, 1100));
    });
  }
  tabs.forEach((t, idx) => {
    t.addEventListener("click", () => select(t.dataset.app));
    t.addEventListener("keydown", (e) => {
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      select(tabs[(idx + d + tabs.length) % tabs.length].dataset.app, true);
    });
    $(".t-progress i", t).addEventListener("animationend", () => {
      if (!t.classList.contains("on")) return;
      select(tabs[(idx + 1) % tabs.length].dataset.app);
    });
  });
  if (showcase) {
    if (reduced) showcase.classList.add("paused");
    showcase.addEventListener("pointerenter", () => showcase.classList.add("paused"));
    showcase.addEventListener("pointerleave", () => !reduced && showcase.classList.remove("paused"));
    // nur laufen lassen, wenn sichtbar
    showcase.classList.add("paused");
    const visIO = "IntersectionObserver" in window && new IntersectionObserver(([e]) => {
      if (reduced) return;
      showcase.classList.toggle("paused", !e.isIntersecting);
      if (e.isIntersecting) $$(".panel.on [data-count]").forEach((el) => countUp(el, 1100));
    }, { threshold: 0.35 });
    visIO && visIO.observe(showcase);
  }

  /* ------------------------------------------------------------------
     8. Details: Befehlspalette, Verlauf, Synchronisierung
     ------------------------------------------------------------------ */
  const palQ = $("#palQ");
  const palItems = $$(".pal-item");
  const queries = ["inhalts", "diagramm", "teilen"];
  const palSets = {
    inhalts: [["scribe", "Inhaltsverzeichnis einfügen", ["Strg", "Alt", "I"]], ["grid", "Inhalt aus Grid verknüpfen"], ["folio", "Inhalt als Notiz in Folio speichern"]],
    diagramm: [["grid", "Diagramm aus Auswahl erstellen", ["Alt", "F1"]], ["stage", "Diagramm in Folie einfügen"], ["scribe", "Diagramm beschriften"]],
    teilen: [["orbit", "Mit Klasse 4BK teilen", ["Strg", "⇧", "S"]], ["orbit", "Link kopieren"], ["stage", "Als PDF exportieren und teilen"]],
  };
  function renderPal(q) {
    palSets[q].forEach(([app, label, keys], i) => {
      const el = palItems[i];
      el.innerHTML = `<svg class="glyph xs c-${app}"><use href="#g-${app}"/></svg>${label}${keys ? keys.map((k) => `<kbd>${k}</kbd>`).join("") : ""}`;
      el.classList.toggle("on", i === 0);
    });
  }
  async function palLoop() {
    let n = 0;
    for (;;) {
      const q = queries[n % queries.length];
      palQ.textContent = "";
      await sleep(400);
      for (const ch of q) { palQ.textContent += ch; await sleep(90 + Math.random() * 60); }
      renderPal(q);
      for (let i = 1; i < 3; i++) {
        await sleep(1100);
        palItems.forEach((el, j) => el.classList.toggle("on", j === i));
      }
      await sleep(1500);
      n++;
    }
  }

  const histItems = $$("#history li");
  async function histLoop() {
    let i = 0;
    for (;;) {
      await sleep(1800);
      i = (i + 1) % histItems.length;
      histItems.forEach((li, j) => li.classList.toggle("on", j === i));
    }
  }

  const phone = $$("#syncList li")[1];
  async function syncLoop() {
    const st = $(".st", phone);
    for (;;) {
      st.className = "st wait"; st.textContent = "Offline · 3 Änderungen warten";
      await sleep(3000);
      st.className = "st syncing"; st.textContent = "Wieder online · gleiche ab …";
      await sleep(1800);
      st.className = "st ok"; st.textContent = "Synchronisiert";
      await sleep(3200);
    }
  }

  const details = $("#details");
  if (details && !reduced && "IntersectionObserver" in window) {
    const dIO = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      palQ && palLoop();
      histItems.length && histLoop();
      phone && syncLoop();
      dIO.disconnect();
    }, { threshold: 0.25 });
    dIO.observe(details);
  }

  /* ------------------------------------------------------------------
     9. Preise: Monatlich / Jährlich
     ------------------------------------------------------------------ */
  const billing = $(".billing");
  if (billing) {
    const knob = document.createElement("span");
    knob.className = "knob";
    billing.prepend(knob);
    const btns = $$("button", billing);
    const place = (b) => { knob.style.width = `${b.offsetWidth}px`; knob.style.transform = `translateX(${b.offsetLeft}px)`; };
    const current = () => btns.find((b) => b.classList.contains("on"));
    requestAnimationFrame(() => place(current()));
    addEventListener("resize", () => place(current()));
    document.fonts && document.fonts.ready.then(() => place(current()));
    btns.forEach((b) => b.addEventListener("click", () => {
      if (b.classList.contains("on")) return;
      btns.forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); });
      place(b);
      const mode = b.dataset.billing;
      $$("[data-monthly]").forEach((el) => {
        el.innerHTML = el.dataset[mode];
        el.classList.remove("flip"); void el.offsetWidth; el.classList.add("flip");
      });
    }));
  }

  /* ------------------------------------------------------------------
     10. FAQ: weich auf- und zuklappen
     ------------------------------------------------------------------ */
  $$(".faq details").forEach((d) => {
    const s = $("summary", d);
    const ans = $(".ans", d);
    s.addEventListener("click", (e) => {
      if (reduced) return;
      e.preventDefault();
      if (d.open) {
        ans.style.height = `${ans.scrollHeight}px`;
        requestAnimationFrame(() => { ans.style.height = "0px"; });
        ans.addEventListener("transitionend", () => { d.open = false; ans.style.height = ""; }, { once: true });
      } else {
        d.open = true;
        ans.style.height = "0px";
        requestAnimationFrame(() => { ans.style.height = `${ans.scrollHeight}px`; });
        ans.addEventListener("transitionend", () => { ans.style.height = ""; }, { once: true });
      }
    });
  });

  /* ------------------------------------------------------------------
     11. Newsletter (ohne Server, nur Rückmeldung)
     ------------------------------------------------------------------ */
  const form = $("#notify");
  const msg = $("#notifyMsg");
  form && form.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = form.mail.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      msg.textContent = "Das sieht noch nicht nach einer E-Mail-Adresse aus.";
      return;
    }
    msg.textContent = "Danke – wir melden uns, sobald es Neues gibt.";
    form.reset();
  });

  $("#year").textContent = new Date().getFullYear();
})();
