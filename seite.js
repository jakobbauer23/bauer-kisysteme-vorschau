// Beispiel je Branche auf Desktop und Handy, Auftritte beim Scrollen, Uhr am Uhrturm
// und die Knöpfe, die das Chat-Widget öffnen. Ohne Script steht die Seite fertig da.
const BEISPIELE = {
  gastro: {
    name: "Gasthaus Kürbisblüte", punkte: ["Speisekarte", "Anfahrt", "Reservieren"],
    titel: "Speisekarte", zeilen: [["Kürbiscremesuppe", "6,90"], ["Käferbohnensalat", "8,40"], ["Backhendl", "15,90"], ["Apfelstrudel", "5,20"]], hinweis: "Dienstag bis Samstag 11 bis 22 Uhr, Montag Ruhetag",
    frage: "Habt ihr am Montag offen?", antwort: "Montag ist Ruhetag. Dienstag bis Samstag haben wir von 11 bis 22 Uhr geöffnet.",
  },
  unterkunft: {
    name: "Pension Almrose", punkte: ["Zimmer", "Frühstück", "Buchen"],
    titel: "Zimmer", zeilen: [["Einzelzimmer", "64\u00a0€"], ["Doppelzimmer", "98\u00a0€"], ["Familienzimmer", "136\u00a0€"], ["Hund", "12\u00a0€"]], hinweis: "Preise pro Nacht",
    frage: "Darf mein Hund mitkommen?", antwort: "Ja, Hunde sind willkommen. Pro Nacht kostet das 12\u00a0€.",
  },
  friseur: {
    name: "Salon Haarfein", punkte: ["Leistungen", "Preise", "Termin"],
    titel: "Preise", zeilen: [["Waschen, Schneiden, Föhnen, kurz", "48\u00a0€"], ["Waschen, Schneiden, Föhnen, lang", "62\u00a0€"], ["Herrenschnitt", "34\u00a0€"]], hinweis: "Dienstag bis Freitag 9 bis 18 Uhr",
    frage: "Was kostet Waschen, Schneiden, Föhnen?", antwort: "Bei kurzem Haar 48\u00a0€, bei langem Haar 62\u00a0€.",
  },
  fitness: {
    name: "Studio Auftrieb", punkte: ["Angebot", "Mitgliedschaft", "Probetraining"],
    titel: "Mitgliedschaft", zeilen: [["Monatlich kündbar", "59\u00a0€"], ["12 Monate", "45\u00a0€"], ["Erstes Probetraining", "kostenlos"]], hinweis: "Fürs Probetraining bitte vorher kurz anmelden",
    frage: "Kann ich einmal probetrainieren?", antwort: "Ja, das erste Probetraining ist kostenlos. Bitte melden Sie sich vorher kurz an.",
  },
  // Mit Absicht eine Frage ohne Antwort: So verhält er sich, wenn die Angabe fehlt.
  fahrschule: {
    name: "Fahrschule Grünphase", punkte: ["Kurse", "Ablauf", "Anmelden"],
    titel: "Kurse", zeilen: [["B-Kurs am Tag", "2 Wochen"], ["B-Kurs am Abend", "4 Wochen"], ["Moped", "ab 15 Jahren"]], hinweis: "Freie Plätze gern am Telefon",
    frage: "Ist im nächsten B-\u2060Kurs noch Platz?", antwort: "Das kann ich Ihnen nicht verlässlich sagen. Unser Team hilft Ihnen direkt weiter, am schnellsten am Telefon.",
  },
};

const geraete = document.querySelector(".geraete");
const setzen = (auswahl, text) => geraete.querySelectorAll(auswahl).forEach((el) => { el.textContent = text; });

function zeigen(branche) {
  const b = BEISPIELE[branche];
  geraete.dataset.branche = branche;
  setzen("[data-name]", b.name);
  b.punkte.forEach((punkt, i) => setzen(`[data-punkt="${i}"]`, punkt));
  setzen("[data-titel]", b.titel);
  setzen("[data-hinweis]", b.hinweis);
  for (const liste of geraete.querySelectorAll("[data-zeilen]")) {
    liste.replaceChildren(...b.zeilen.map((zeile) => {
      const li = document.createElement("li");
      li.append(...zeile.map((text) => Object.assign(document.createElement("span"), { textContent: text })));
      return li;
    }));
  }
  setzen("[data-frage]", b.frage);
  setzen("[data-antwort]", b.antwort);
}

// Nach dem Wechsel läuft das Gespräch auf beiden Geräten im Gleichtakt: Frage, Tippen, Antwort.
// Ein neuer Wechsel bricht das laufende Gespräch ab, die Texte stehen immer sofort im Dokument.
const ruhig = matchMedia("(prefers-reduced-motion: reduce)");
const RAUS = "cubic-bezier(.23, 1, .32, 1)";
const blase = (weg) => [{ opacity: 0, transform: `translateY(${weg}px) scale(.95)` }, { opacity: 1, transform: "none" }];
const huepfen = [{ opacity: 0.35 }, { opacity: 1, transform: "translateY(-35%)" }, { opacity: 0.35 }];
const TAKT = {
  ".web-kopf, .web-bild": [[{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: "ease" }],
  "[data-frage]": [blase(8), { duration: 260, delay: 90, easing: RAUS }],
  ".tippt": [[{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.88 }, { opacity: 0 }], { duration: 640, delay: 340 }],
  ".tippt i:nth-child(1)": [huepfen, { duration: 420, delay: 380 }],
  ".tippt i:nth-child(2)": [huepfen, { duration: 420, delay: 470 }],
  ".tippt i:nth-child(3)": [huepfen, { duration: 420, delay: 540 }],
  "[data-antwort]": [blase(8), { duration: 300, delay: 940, easing: RAUS }],
};
function abspielen() {
  for (const [auswahl, [bilder, zeit]] of Object.entries(TAKT)) {
    for (const el of geraete.querySelectorAll(auswahl)) {
      el.getAnimations().forEach((a) => a.cancel());
      if (!ruhig.matches) el.animate(bilder, { fill: "backwards", ...zeit });
    }
  }
}

for (const feld of document.querySelectorAll('input[name="branche"]')) {
  feld.addEventListener("change", () => { zeigen(feld.value); abspielen(); });
  if (feld.checked) zeigen(feld.value); // Firefox merkt sich die Auswahl beim Neuladen
}

for (const knopf of document.querySelectorAll("[data-chat-oeffnen]")) {
  knopf.addEventListener("click", () => {
    const chat = document.querySelector("bauer-ki-chat");
    const meldung = knopf.closest("div").querySelector(".meldung");
    meldung.hidden = Boolean(chat);
    if (chat) chat.oeffnen();
    else meldung.textContent = "Der Assistent ist gerade nicht erreichbar. Rufen Sie an oder schreiben Sie eine E-Mail, die Kontaktdaten stehen unten.";
  });
}

// Der Zeitstrahl zeichnet sich einmal, sobald man hinkommt. Was beim Laden schon zu sehen ist, bleibt stehen.
if ("IntersectionObserver" in window && !ruhig.matches) {
  const beobachter = new IntersectionObserver((eintraege) => {
    for (const { target, isIntersecting } of eintraege) {
      if (!isIntersecting) continue;
      beobachter.unobserve(target);
      target.classList.replace("wartet", "laeuft");
    }
  }, { rootMargin: "0px 0px -22% 0px" });
  for (const el of document.querySelectorAll("[data-auftritt]")) {
    if (el.getBoundingClientRect().top < innerHeight) continue;
    el.classList.add("wartet");
    beobachter.observe(el);
  }
}

// Der Uhrturm geht richtig. Großer Zeiger: Stunden, kleiner Zeiger: Minuten, wie am Schlossberg.
function stellen() {
  const [h, m] = new Intl.DateTimeFormat("de-AT", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Europe/Vienna" })
    .format(new Date()).split(":").map(Number);
  document.getElementById("zeiger-stunde").setAttribute("transform", `rotate(${(h % 12) * 30 + m / 2} 1230 211)`);
  document.getElementById("zeiger-minute").setAttribute("transform", `rotate(${m * 6} 1230 211)`);
}
stellen();
setInterval(stellen, 20000);
