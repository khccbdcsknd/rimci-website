// Entwurf Freeway B42: Menü am Handy, Sprungmarken ohne #, Einblenden beim Scrollen.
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
    // Link von der anderen Unterseite, etwa Speisekarte zu Kontakt: Sprung behalten, nur die Adresse säubern
    addEventListener("load", sauber, { once: true });
  } else if (location.hash || art === "reload") {
    if (location.hash) sauber();
    nachOben();
    addEventListener("load", nachOben, { once: true });
  }

  const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Sprünge innerhalb der Seite: hinscrollen, ohne die Adresse zu ändern
  const ohneIndex = (pfad) => pfad.replace(/index\.html$/, "");
  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href*="#"]');
    if (!link || link.origin !== location.origin || ohneIndex(link.pathname) !== ohneIndex(location.pathname)) return;
    const ziel = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!ziel) return;
    e.preventDefault();
    ziel.scrollIntoView({ behavior: ruhig ? "auto" : "smooth", block: "start" });
    if (!ziel.hasAttribute("tabindex")) ziel.setAttribute("tabindex", "-1");
    ziel.focus({ preventScroll: true });
  });

  // Menü am Handy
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

  // Einblenden: Karten, Kühlergrill, Burger und Zettel kommen beim Scrollen herein, die Kritzel zeichnen sich
  const teile = document.querySelectorAll(".auf");
  if (!("IntersectionObserver" in window) || ruhig) {
    teile.forEach((el) => el.classList.add("da"));
    return;
  }
  const einblenden = new IntersectionObserver((eintraege) => {
    for (const eintrag of eintraege) {
      if (eintrag.isIntersecting) {
        eintrag.target.classList.add("da");
        einblenden.unobserve(eintrag.target);
      }
    }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.1 });
  teile.forEach((el) => einblenden.observe(el));
})();
