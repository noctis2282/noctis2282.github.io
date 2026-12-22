/* Noctis : affichage des pages. Pour ajouter un avis, modifier contenu.js. */
const CATS = {
  films:   { type: "film",    nom: "Films",   un: "Film" },
  series:  { type: "serie",   nom: "Séries",  un: "Série" },
  animes:  { type: "anime",   nom: "Animés",  un: "Animé" },
  musique: { type: "musique", nom: "Musique", un: "Musique" }
};
const parType = t => Object.entries(CATS).find(([, c]) => c.type === t);
const calme = matchMedia("(prefers-reduced-motion: reduce)");
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/ (?=[:;!?])/g, "\u00a0").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const slug = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const jour = d => new Date(d + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
const paras = t => String(t ?? "").trim().split(/\n\s*\n/).map(p => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`).join("");

const avis = AVIS.map(a => ({ ...a, id: slug(a.type + "-" + a.titre + "-" + (a.annee || "")) }))
  .sort((a, b) => b.date.localeCompare(a.date));

/* ---------- Visuels ---------- */
// ellipse en croissant, reprise du logo
function croissant(cx, cy, rx, ry, gros, fin) {
  const e = (x, y, a, b) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0z`;
  const k = (gros - fin) / 2, m = (gros + fin) / 2;
  return e(cx, cy, rx, ry) + e(cx + k, cy, rx - m, ry - Math.min(m, ry * .16));
}
const etoile = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M.3-1Q.13-.13 1 0Q.02.2-.33 1Q-.13.13-1 0Q-.02-.2.3-1z"/>`;
function visuel(a) {
  if (a.image) return `<img src="${esc(a.image)}" alt="" loading="lazy">`;
  let g = 7; for (const c of a.id) g = (g * 31 + c.charCodeAt(0)) >>> 0;
  const v = g % 3, fond = ["#0a0b0c", "#d9dcdf", "#2b2e31"][v], enc = ["#f4f5f6", "#0a0b0c", "#f4f5f6"][v], r = (g >> 4) % 50 - 25;
  const c = (...p) => `<path fill-rule="evenodd" d="${croissant(...p)}"/>`;
  const motif = {
    film: `<g transform="rotate(${r} 150 200)">${c(150, 200, 190, 74, 34, 2)}${c(150, 200, 206, 88, 5, 3)}</g>${etoile(212, 150, 30)}`,
    serie: [0, 1, 2, 3, 4].map(i => `<g transform="rotate(${r / 2} 150 200)">${c(150, 112 + i * 44, 116 - i * 9, 34, 22 - i * 4, 2)}</g>`).join(""),
    anime: `${etoile(150, 196, 128)}<g transform="rotate(${r - 20} 150 196)">${c(150, 196, 168, 40, 14, 2)}</g>`,
    musique: `${c(150, 200, 118, 118, 40, 3)}${c(150, 200, 66, 66, 5, 3)}${c(150, 200, 54, 54, 5, 3)}${etoile(150, 200, 24)}`
  }[a.type];
  return `<svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="400" fill="${fond}"/><g fill="${enc}">${motif}</g></svg>`;
}

// Visuel neutre, affiché tant qu'il n'y a pas encore de contenu
const TYPES = ["film", "anime", "musique", "serie"];
const neutre = i => visuel({ type: TYPES[i % 4], id: "noctis-" + "abcdefgh"[i % 8] });

/* ---------- Morceaux de page ---------- */
const lien = a => `#/avis/${a.id}`;
const verdict = a => `<span class="verdict ${a.recommande ? "oui" : "non"}">${a.recommande ? "Je recommande" : "Je ne recommande pas"}</span>`;
const demo = a => a.exemple ? `<span class="demo">Exemple</span>` : "";
const credit = a => [a.auteur, a.annee].filter(Boolean).map(esc).join(", ");
const carte = a => `<li><a class="carte" href="${lien(a)}"><span class="cover">${visuel(a)}</span>
  <strong>${esc(a.titre)}</strong><span class="info">${credit(a)}</span>${verdict(a)}${demo(a)}</a></li>`;
const formulaire = () => {
  const ouvert = !!REGLAGES.newsletter.action;
  return `<form class="inscrire" method="post" target="_blank" action="${esc(REGLAGES.newsletter.action)}">
    <label for="email">Ton adresse email</label>
    <div class="champ"><input id="email" type="email" required autocomplete="email" name="${esc(REGLAGES.newsletter.champEmail)}" placeholder="prenom@exemple.fr" ${ouvert ? "" : "disabled"}>
    <button type="submit" ${ouvert ? "" : "disabled"}>S'inscrire</button></div>
    <p class="note">${ouvert ? "Un email par mois. Ton adresse sert uniquement à ça, et tu peux te désinscrire dans chaque email. <a href='#/confidentialite'>Confidentialité</a>" : "Les inscriptions ouvrent bientôt."}</p>
    <input type="hidden" name="email_address_check" value=""><input type="hidden" name="locale" value="fr"><p class="retour" role="status"></p></form>`;
};
const bandeau = () => `<section class="lettre"><div><h2>Mes recos, chaque mois</h2>
  <p>Ce que j'ai découvert, ce que ça m'a fait et ce que je te conseille, dans un seul email.</p></div>${formulaire()}</section>`;

/* ---------- Pages ---------- */
function accueil() {
  const [une, ...suite] = avis;
  return `<section class="hero">
    <h1><span>Vu la</span> <span>nuit</span></h1>
    <div class="ciel"><div class="halo"></div>${logoAnime()}</div>
    <div class="intro"><p class="gros">Je me cultive, une œuvre à la fois.</p>
      <p>Films, séries, animés, musique : ce que j'ai ressenti, et à qui je le conseille.</p></div>
    ${une ? `<a class="sortie" href="${lien(une)}"><span class="cover">${visuel(une)}</span>
      <span class="sortie-txt"><em>Dernière sortie</em><strong>${esc(une.titre)}</strong><i>Lire mon ressenti</i></span></a>` : `<div class="sortie attente"><span class="cover">${neutre(0)}</span>
      <span class="sortie-txt"><em>Dernière sortie</em><strong>Bientôt</strong></span></div>`}
  </section>
  <section class="nouveau"><h2>Dernières nouveautés</h2>
  ${une ? `<div class="nouveau-grille">
    <a class="une" href="${lien(une)}"><span class="cover">${visuel(une)}</span><span class="une-txt"><span class="info">${parType(une.type)[1].un}, ${jour(une.date)}</span>
      <strong>${esc(une.titre)}</strong><span class="extrait">${esc(une.avis.split(/\n/)[0])}</span><span>${verdict(une)}${demo(une)}</span></span></a>
    <ol class="fil">${suite.slice(0, 5).map(a => `<li><a href="${lien(a)}"><span class="cover">${visuel(a)}</span>
      <span><strong>${esc(a.titre)}</strong><span class="info">${parType(a.type)[1].un}, ${jour(a.date)}</span></span>${verdict(a)}</a></li>`).join("")}</ol>
  </div>` : `<div class="nouveau-grille">
    <div class="une"><span class="cover">${neutre(1)}</span><span class="une-txt"><strong>Bientôt</strong><span class="extrait">La première découverte arrive bientôt.</span></span></div>
    <ol class="fil">${Object.entries(CATS).map(([k, c], i) => `<li><a href="#/${k}"><span class="cover">${neutre(TYPES.indexOf(c.type) + 4)}</span>
      <span><strong>${c.nom}</strong><span class="info">Bientôt</span></span></a></li>`).join("")}</ol></div>`}</section>${bandeau()}`;
}
function categorie(cle) {
  const c = CATS[cle], l = avis.filter(a => a.type === c.type);
  return `<section class="page"><div class="tete"><h1>${c.nom}</h1>
    ${l.length ? `<label class="filtre"><input type="checkbox"><span>Seulement ce que je recommande</span></label>` : ""}</div>
    <ul class="grille">${l.map(carte).join("")}</ul>
    <p class="vide" ${l.length ? "hidden" : ""}>Rien ici pour l'instant. La première découverte arrive bientôt.</p></section>${bandeau()}`;
}
function fiche(a) {
  const [cle, c] = parType(a.type), meme = avis.filter(x => x.type === a.type && x !== a).slice(0, 4);
  return `<article class="page fiche"><div class="cover">${visuel(a)}</div><div class="texte">
    <p class="info"><a href="#/${cle}">${c.nom}</a><span>${jour(a.date)}</span>${demo(a)}</p>
    <h1>${esc(a.titre)}</h1><p class="credit">${credit(a)}</p>
    ${a.synopsis ? `<h2>${a.type === "musique" ? "Présentation" : "Synopsis"}</h2><div class="synopsis">${paras(a.synopsis)}</div>` : ""}
    <h2>Mon ressenti</h2><div class="avis">${paras(a.avis)}</div>
    <div class="reco ${a.recommande ? "" : "non"}"><strong>${a.recommande ? "Je recommande" : "Je ne recommande pas"}</strong>${a.pour ? `<p><b>Pour qui ?</b> ${esc(a.pour)}</p>` : ""}</div>
  </div></article>${meme.length ? `<section class="page suite"><h2>Dans la même catégorie</h2><ul class="grille">${meme.map(carte).join("")}</ul></section>` : ""}`;
}
const inscription = () => `<section class="page simple"><h1>Inscris-toi</h1>
  <p class="gros">Chaque mois, un email avec tout ce que j'ai vu, écouté et aimé.</p>${formulaire()}</section>`;
const support = () => `<section class="page simple"><h1>Support</h1>
  <p class="gros">Une question, un problème, une œuvre à me conseiller ? Écris-moi.</p>
  ${REGLAGES.emailSupport ? `<p><a class="mail" href="mailto:${esc(REGLAGES.emailSupport)}">${esc(REGLAGES.emailSupport)}</a></p>` : `<p class="note">L'adresse email arrive bientôt.</p>`}</section>`;
const confidentialite = () => `<section class="page simple legal"><h1>Tes données</h1>
  <p class="gros">Je récolte le minimum : ton adresse email, si tu t'inscris.</p>
  <h2>Qui s'en occupe</h2><p>Noctis, le créateur de ce site. Pour toute question : <a href="mailto:${esc(REGLAGES.emailSupport)}">${esc(REGLAGES.emailSupport)}</a>.</p>
  <h2>À quoi sert ton adresse</h2><p>À t'envoyer un email par mois avec mes découvertes, et rien d'autre. Elle n'est ni vendue ni prêtée. Tu ne reçois rien tant que tu n'as pas confirmé ton inscription dans le premier email.</p>
  <h2>Où elle est gardée</h2><p>Chez Brevo, le service qui envoie les emails. Brevo me donne aussi des statistiques, comme les ouvertures et les clics.</p>
  <h2>Combien de temps</h2><p>Jusqu'à ta désinscription. Tu peux te désinscrire avec le lien présent dans chaque email du mois. Pour que ton adresse soit complètement effacée, écris-moi.</p>
  <h2>Quand tu visites le site</h2><p>Je n'utilise ni publicité ni outil de mesure d'audience. Ton choix entre le jour et la nuit est retenu dans ton navigateur, et ne m'est pas envoyé. Le site est hébergé par GitHub et les polices viennent de Bunny Fonts : comme pour tout site, ces services reçoivent ton adresse IP pour t'envoyer les pages.</p>
  <h2>Tes droits</h2><p>Tu peux demander à voir, corriger ou effacer tes données, ou retirer ton accord à tout moment, en m'écrivant. Si ma réponse ne te convient pas, tu peux t'adresser à la <a href="https://www.cnil.fr/" target="_blank" rel="noopener">CNIL</a>.</p>
  <p class="note">Mise à jour : 22 décembre 2026</p></section>`;
const perdu = () => `<section class="page simple"><h1>Introuvable</h1><p class="gros">Cette page n'existe pas ou plus.</p><p><a class="pill" href="#/">Retour à l'accueil</a></p></section>`;

/* ---------- Logo animé et orbite de l'accueil ---------- */
// Le logo est découpé en lettres : chaque morceau garde exactement sa forme d'origine (repère 820 x 272).
function logoAnime() {
  const bas = [91, 207.6, 324.8, 442.6, 560.3, 595.5, 745], pc = pts => pts.map(([x, y]) => `${(x / 8.2).toFixed(2)}% ${(y / 2.72).toFixed(2)}%`).join(",");
  const lettres = [0, 1, 2, 3, 4, 5].map(i => {
    const g = bas[i], d = bas[i + 1], p = i === 3 ? [[g + 38, 66], [560, 66], [560, 95], [d + 30, 95], [d, 190.6], [g, 190.6]] : [[g + 30, 95], [d + 30, 95], [d, 190.6], [g, 190.6]];
    return `<i class="lettre-l" style="--i:${i};clip-path:polygon(${pc(p)})"></i>`;
  }).join("");
  return `<div class="logo-anime" aria-hidden="true"><svg viewBox="0 0 820 272"><path class="contour" pathLength="1" d="M2.5 136a407.5 133 0 1 1 815 0a407.5 133 0 1 1-815 0z"/><path class="eclat" fill-rule="evenodd"/><g transform="translate(613.4 73.2) scale(21.2)"><path class="etoile" d="M.3-1Q.13-.13 1 0Q.02.2-.33 1Q-.13.13-1 0Q-.02-.2.3-1z"/></g></svg>
    ${lettres}</div>`;
}
let stop = null;
function orbite() {
  const hero = $(".hero"), ciel = $(".ciel"), logo = $(".logo-anime"), eclat = $(".eclat");
  const N = 8, cartes = [];
  for (let i = 0; i < N; i++) {
    const a = avis.length ? avis[i % avis.length] : null, el = document.createElement(a ? "a" : "span");
    el.className = "satellite"; el.innerHTML = a ? visuel(a) : neutre(i); if (a) el.href = lien(a);
    if (i < avis.length) el.setAttribute("aria-label", a.titre); else { el.tabIndex = -1; el.setAttribute("aria-hidden", "true"); }
    ciel.append(el); cartes.push(el);
  }
  const anneaux = ["arriere", "avant"].map(n => { const d = document.createElement("div"); d.className = "anneau " + n; ciel.append(d); return d; });
  let rx, ry, phase = .5, tour = 0, avant = 0, mx = 0, my = 0, tx = 0, ty = 0, pause = false, visible = true, raf = 0;
  const rot = -.055;
  // le croissant de l'ellipse : l'épaisseur tourne lentement autour du logo
  const lumiere = a => {
    const e = (x, y, w, h) => `M${x - w} ${y}a${w} ${h} 0 1 0 ${2 * w} 0a${w} ${h} 0 1 0 ${-2 * w} 0z`;
    eclat.setAttribute("d", e(411, 136.5, 395, 119.5) + e(411 + 9 * Math.cos(a), 136.5 + 3.6 * Math.sin(a), 384, 114));
  };
  const mesure = () => {
    const w = hero.clientWidth, d = parseFloat(getComputedStyle(logo).width) / 1.32;
    rx = Math.min(w * .42, d * 1.5); ry = logo.offsetHeight / 2 + (cartes[0] ? cartes[0].offsetHeight * (w < 700 ? .52 : .38) : 40);
    const box = `${-rx - 40} ${-rx - 40} ${2 * rx + 80} ${2 * rx + 80}`;
    anneaux.forEach((an, i) => an.innerHTML = `<svg width="${2 * rx + 80}" viewBox="${box}"><defs><clipPath id="c${i}"><rect x="${-rx * 2}" y="${i ? 0 : -rx * 2}" width="${rx * 4}" height="${rx * 2}"/></clipPath></defs>
      <g transform="rotate(${rot * 180 / Math.PI})"><g clip-path="url(#c${i})"><path fill-rule="evenodd" d="${croissant(0, 0, rx, ry, Math.max(7, rx * .022), 1.5)}${croissant(0, 0, rx + 12, ry + 10, 2, 1.5)}"/></g></g></svg>`);
    place();
  };
  const place = () => cartes.forEach((el, i) => {
    const a = phase + i / N * Math.PI * 2, x0 = Math.cos(a) * rx, y0 = Math.sin(a) * ry, z = Math.sin(a), s = .74 + .26 * z;
    el.style.transform = `translate(-50%,-50%) translate(${x0 * Math.cos(rot) - y0 * Math.sin(rot)}px,${x0 * Math.sin(rot) + y0 * Math.cos(rot)}px) scale(${s}) rotateY(${Math.cos(a) * -38}deg)`;
    el.style.zIndex = z > 0 ? 5 : 1;
  });
  const image = t => {
    raf = 0; const dt = Math.min(.05, (t - avant) / 1000 || 0); avant = t;
    if (!calme.matches) {
      if (!pause) phase += dt * .13;
      tour += dt * .75; lumiere(tour);
      mx += (tx - mx) * .06; my += (ty - my) * .06;
      logo.style.transform = `translate(-50%,-50%) rotateY(${mx * 16}deg) rotateX(${my * -14}deg)`;
    }
    place();
    if (visible) raf = requestAnimationFrame(image);
  };
  const bouge = e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; };
  ciel.addEventListener("pointerover", e => { if (e.target.closest(".satellite")) pause = true; });
  ciel.addEventListener("pointerout", () => pause = false);
  ciel.addEventListener("focusin", () => pause = true); ciel.addEventListener("focusout", () => pause = false);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(image); });
  io.observe(hero); addEventListener("resize", mesure); addEventListener("pointermove", bouge, { passive: true });
  lumiere(0); mesure(); raf = requestAnimationFrame(image);
  return () => { visible = false; cancelAnimationFrame(raf); io.disconnect(); removeEventListener("resize", mesure); removeEventListener("pointermove", bouge); };
}
/* ---------- Navigation ---------- */
const main = $("#contenu");
function route(premiere) {
  const h = location.hash; if (h && !h.startsWith("#/")) return; // ancre interne
  const [p = "", id] = h.replace(/^#\//, "").split("/");
  let html, titre = "", a;
  if (!p) html = accueil();
  else if (Object.hasOwn(CATS, p)) { html = categorie(p); titre = CATS[p].nom; }
  else if (p === "avis" && (a = avis.find(x => x.id === id))) { html = fiche(a); titre = a.titre; }
  else if (p === "inscription") { html = inscription(); titre = "Inscription"; }
  else if (p === "support") { html = support(); titre = "Support"; }
  else if (p === "confidentialite") { html = confidentialite(); titre = "Confidentialité"; }
  else { html = perdu(); titre = "Introuvable"; }
  if (stop) { stop(); stop = null; }
  main.innerHTML = html; document.title = titre ? `${titre} | Noctis` : "Noctis";
  const actif = a ? parType(a.type)[0] : p;
  document.querySelectorAll(".top nav a, .support-link").forEach(l => l.getAttribute("href") === "#/" + actif ? l.setAttribute("aria-current", "page") : l.removeAttribute("aria-current"));
  if (!p) stop = orbite();
  const f = $(".filtre input");
  if (f) f.onchange = () => {
    const l = avis.filter(x => x.type === CATS[p].type && (!f.checked || x.recommande));
    $(".grille").innerHTML = l.map(carte).join(""); $(".vide").hidden = !!l.length;
  };
  if (premiere !== true) { scrollTo(0, 0); main.focus({ preventScroll: true }); }
}
function theme() { return document.documentElement.dataset.theme === "nuit"; }
const bt = $(".theme"), majTheme = () => bt.setAttribute("aria-pressed", theme());
bt.onclick = () => {
  if (theme()) delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = "nuit";
  try { localStorage.setItem("noctis-theme", theme() ? "nuit" : "jour"); } catch (e) {}
  majTheme();
};
majTheme();
$("#reseaux").innerHTML = Object.entries(REGLAGES.reseaux).filter(([, u]) => u).map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join("");
// Inscription à l'email du mois : envoyée à Brevo sans quitter la page
document.addEventListener("submit", async e => {
  const f = e.target.closest(".inscrire"); if (!f) return;
  e.preventDefault();
  const b = f.querySelector("button"), r = f.querySelector(".retour");
  b.disabled = true; r.textContent = "Envoi en cours...";
  try {
    const d = await (await fetch(f.action + "?isAjax=1", { method: "POST", body: new FormData(f) })).json();
    r.textContent = d.success ? d.message || "C'est noté, merci !" : Object.values(d.errors || {})[0] || d.message || "Ça n'a pas marché. Vérifie ton adresse et réessaie.";
    if (d.success) f.reset();
  } catch { r.textContent = "Ça n'a pas marché. Vérifie ta connexion et réessaie."; }
  b.disabled = false;
});
addEventListener("hashchange", route); route(true);
