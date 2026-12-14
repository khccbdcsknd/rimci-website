// Entwurf Dickworz: Menü am Handy, Einblenden, Sticker drehen sich beim Scrollen, die Rübe schwebt.
(() => {
  // Die Seite beginnt oben. Sprungmarken wie #kontakt bleiben nicht in der Adresse stehen, sonst landet man beim
  // nächsten Öffnen, Neuladen oder Wiederherstellen des Tabs wieder ganz unten.
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  const art = performance.getEntriesByType ? (performance.getEntriesByType("navigation")[0] || {}).type : "";
  const sauber = () => history.replaceState(history.state, "", location.pathname + location.search);
  const nachOben = () => window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  let vonHier = false;
  try {
    vonHier = new URL(document.referrer).origin === location.origin;
  } catch (e) {}
  if (location.hash && art === "navigate" && vonHier) {
    // Link von einer anderen Unterseite, etwa Speisekarte zu Reservieren: Sprung behalten, nur die Adresse säubern
    addEventListener("load", sauber, { once: true });
  } else if (location.hash || art === "reload") {
    if (location.hash) sauber();
    nachOben();
    addEventListener("load", nachOben, { once: true });
  }

  // Sprünge innerhalb der Seite: hinscrollen, ohne die Adresse zu ändern
  const ohneIndex = (pfad) => pfad.replace(/index\.html$/, "");
  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href*="#"]');
    if (!link || link.origin !== location.origin || ohneIndex(link.pathname) !== ohneIndex(location.pathname)) return;
    const ziel = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!ziel) return;
    e.preventDefault();
    const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
    ziel.scrollIntoView({ behavior: ruhig ? "auto" : "smooth", block: "start" });
    if (!ziel.hasAttribute("tabindex")) ziel.setAttribute("tabindex", "-1");
    ziel.focus({ preventScroll: true });
  });

  const burger = document.querySelector(".kopf .burger");
  const menue = document.getElementById("menue");

  if (burger && menue) {
    const zu = menue.querySelector(".menue__zu");
    const oeffnen = () => {
      menue.hidden = false;
      burger.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      menue.querySelector("nav a").focus();
    };
    const schliessen = (fokus = true) => {
      menue.hidden = true;
      burger.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      if (fokus) burger.focus();
    };
    burger.addEventListener("click", oeffnen);
    zu.addEventListener("click", () => schliessen());
    menue.addEventListener("click", (e) => {
      if (e.target.closest("a")) schliessen(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !menue.hidden) schliessen();
    });
  }

  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!("IntersectionObserver" in window) || ruhig) {
    document.querySelectorAll(".auf").forEach((el) => el.classList.add("da"));
    return;
  }

  const einblenden = new IntersectionObserver((eintraege) => {
    for (const eintrag of eintraege) {
      if (eintrag.isIntersecting) {
        eintrag.target.classList.add("da");
        einblenden.unobserve(eintrag.target);
      }
    }
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.12 });
  document.querySelectorAll(".auf").forEach((el) => einblenden.observe(el));

  // Wie in der Vorlage: Sticker drehen sich mit dem Scrollen, die Rübe schwebt langsamer als die Seite.
  // Ohne Scroll-Listener: Gerechnet wird pro Bild des Browsers, aber nur, solange eines der Teile zu sehen ist.
  const teile = [...document.querySelectorAll("[data-drehen], [data-schweben]")];
  if (!teile.length) return;
  const sichtbar = new Set();
  let laeuft = false;
  const schritt = () => {
    if (!sichtbar.size) {
      laeuft = false;
      return;
    }
    const mitte = window.innerHeight / 2;
    for (const el of sichtbar) {
      const r = el.getBoundingClientRect();
      const abstand = r.top + r.height / 2 - mitte;
      el.style.transform = el.hasAttribute("data-drehen")
        ? `rotate(${(abstand * -0.35).toFixed(1)}deg)`
        : `translateY(${(abstand * -0.18).toFixed(1)}px)`;
    }
    requestAnimationFrame(schritt);
  };
  const beobachter = new IntersectionObserver((eintraege) => {
    for (const eintrag of eintraege) {
      if (eintrag.isIntersecting) sichtbar.add(eintrag.target);
      else sichtbar.delete(eintrag.target);
    }
    if (sichtbar.size && !laeuft) {
      laeuft = true;
      requestAnimationFrame(schritt);
    }
  }, { rootMargin: "20% 0px" });
  teile.forEach((el) => beobachter.observe(el));
})();
