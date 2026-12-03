// Open360 – Website-Interaktionen
(() => {
  "use strict";

  /* ---------- Navigation ---------- */
  const nav = document.querySelector(".nav");
  const toggle = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");

  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
  });
  links.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      links.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    })
  );

  /* ---------- App-Vorschau im Hero ---------- */
  const win = document.getElementById("demoWindow");
  const title = document.getElementById("demoTitle");
  const buttons = [...win.querySelectorAll(".rail-btn")];
  const screens = [...win.querySelectorAll(".screen")];
  const titles = {
    scribe: "Scribe — Schülerzeitung_Ausgabe12.docx",
    grid: "Grid — Klassenkassa_2026.xlsx",
    stage: "Stage — Referat_Energie.pptx",
    folio: "Folio — Schulnotizen › Biologie",
    orbit: "Orbit — Meine Dateien",
  };
  const order = buttons.map((b) => b.dataset.target);
  let current = 0;
  let timer;

  function show(app) {
    current = order.indexOf(app);
    win.dataset.app = app;
    title.textContent = titles[app];
    buttons.forEach((b) => {
      const on = b.dataset.target === app;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", String(on));
    });
    screens.forEach((s) => s.classList.toggle("active", s.dataset.screen === app));
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function startAuto() {
    if (reducedMotion) return;
    clearInterval(timer);
    timer = setInterval(() => show(order[(current + 1) % order.length]), 4200);
  }

  buttons.forEach((b) =>
    b.addEventListener("click", () => {
      show(b.dataset.target);
      startAuto(); // Timer nach Klick neu starten
    })
  );
  win.addEventListener("mouseenter", () => clearInterval(timer));
  win.addEventListener("mouseleave", startAuto);
  startAuto();

  /* ---------- Preis-Umschalter ---------- */
  const billingBtns = document.querySelectorAll(".bt");
  const amounts = document.querySelectorAll(".amount[data-monthly]");
  billingBtns.forEach((btn) =>
    btn.addEventListener("click", () => {
      const mode = btn.dataset.billing;
      billingBtns.forEach((b) => b.classList.toggle("active", b === btn));
      amounts.forEach((el) => {
        el.style.opacity = 0;
        setTimeout(() => {
          el.textContent = el.dataset[mode];
          el.style.opacity = 1;
        }, 150);
      });
    })
  );

  /* ---------- Einblenden beim Scrollen ---------- */
  const revealTargets = document.querySelectorAll(
    ".section-head, .app-card, .feature, .price-card, .faq details, .about-copy, .about-orbit, .stat"
  );
  if ("IntersectionObserver" in window && !reducedMotion) {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealTargets.forEach((el, i) => {
      el.classList.add("reveal");
      el.style.transitionDelay = `${(i % 3) * 80}ms`;
      io.observe(el);
    });
  }

  /* ---------- Newsletter-Formular (Platzhalter, ohne Backend) ---------- */
  const form = document.getElementById("signupForm");
  const msg = document.getElementById("formMsg");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = form.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      msg.textContent = "Bitte gib eine gültige E-Mail-Adresse ein.";
      return;
    }
    msg.textContent = "Danke! Wir melden uns, sobald es Neuigkeiten gibt. 🎉";
    form.reset();
  });

  /* ---------- Jahr im Footer ---------- */
  document.getElementById("year").textContent = new Date().getFullYear();
})();
