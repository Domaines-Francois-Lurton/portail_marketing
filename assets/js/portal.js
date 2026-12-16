/* =============================================================
   Portail Marketing — logique du portail
   Rendu des tuiles, recherche et date. Aucune dépendance externe.
   Les données proviennent de /config.js (window.PORTAL_CONFIG).
   ============================================================= */

(function () {
  "use strict";

  var cfg = window.PORTAL_CONFIG || {};
  var apps = Array.isArray(cfg.apps) ? cfg.apps : [];
  var brand = cfg.brand || {};
  var announcement = cfg.announcement || {};

  var el = {
    root: document.documentElement,
    eyebrow: document.getElementById("brand-name"),
    title: document.getElementById("hero-title"),
    subtitle: document.getElementById("hero-subtitle"),
    date: document.getElementById("header-date"),
    announcement: document.getElementById("announcement"),
    announcementTrack: document.getElementById("announcement-track"),
    announcementItem: document.getElementById("announcement-item"),
    search: document.getElementById("search"),
    count: document.getElementById("app-count"),
    grid: document.getElementById("app-grid"),
    empty: document.getElementById("empty-state"),
    emptyQuery: document.getElementById("empty-query"),
    footer: document.getElementById("footer-text"),
  };

  /* --- Utilitaires ------------------------------------------- */

  function setText(node, value) {
    if (node && typeof value === "string" && value.length) node.textContent = value;
  }

  // Insensible à la casse ET aux accents : « medaille » trouve « médailles ».
  function normalize(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function formatDate(date) {
    var label = date.toLocaleDateString("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
    return label.charAt(0).toUpperCase() + label.slice(1);
  }

  /* --- Bandeau défilant ---------------------------------------
     Doit rester sur une seule ligne et boucler sans couture : on
     duplique le message, puis on translate la piste de la largeur
     exacte d'un exemplaire (message + espacement). La durée est
     déduite de cette distance pour que la vitesse reste constante,
     quelle que soit la longueur du texte.
     -------------------------------------------------------------- */

  var MARQUEE_GAP = 64; // doit correspondre au `gap` de .announcement__track

  function setupMarquee() {
    var track = el.announcementTrack;
    var item = el.announcementItem;
    if (!track || !item) return;

    if (announcement.direction === "droite-gauche") {
      el.announcement.classList.remove("announcement--ltr");
    } else {
      el.announcement.classList.add("announcement--ltr");
    }

    // Second exemplaire, invisible pour les lecteurs d'écran.
    var clone = item.cloneNode(true);
    clone.removeAttribute("id");
    clone.setAttribute("aria-hidden", "true");
    track.appendChild(clone);

    var speed = Number(announcement.vitesse) > 0 ? Number(announcement.vitesse) : 60;

    function measure() {
      var distance = item.getBoundingClientRect().width + MARQUEE_GAP;
      track.style.setProperty("--marquee-distance", distance + "px");
      track.style.setProperty("--marquee-duration", distance / speed + "s");
    }

    measure();
    // Les largeurs changent une fois la police Inter chargée : on remesure.
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  }

  /* --- Décor de saison -----------------------------------------
     Activé par `saison: 'noel'` dans config.js. Tout est décoratif :
     masqué aux lecteurs d'écran, sans effet sur les clics, et la
     neige est retirée si l'utilisateur a réduit les animations.
     -------------------------------------------------------------- */

  var SNOW_FLAKES = 90;

  // Tirage pseudo-aléatoire à graine fixe : la neige est irrégulière
  // mais identique à chaque chargement (pas de saut au rafraîchissement).
  function makeRandom(seed) {
    return function () {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
  }

  function buildSnow() {
    var random = makeRandom(2026);
    var snow = document.createElement("div");
    snow.className = "snow";
    snow.setAttribute("aria-hidden", "true");

    for (var i = 0; i < SNOW_FLAKES; i++) {
      // Trois plans : lointain (petit, lent, pâle), moyen, proche.
      var depth = i % 3;
      var fall = [24, 18, 13][depth] * (0.85 + random() * 0.4);
      var flake = document.createElement("span");
      flake.className = "snow__flake";
      // De -6 % à 100 % : le vent pousse vers la droite, il faut donc
      // aussi des flocons qui entrent par le bord gauche.
      flake.style.setProperty("--x", (((i + random()) * 106) / SNOW_FLAKES - 6).toFixed(2) + "%");
      flake.style.setProperty("--size", [4, 6, 9][depth] + "px");
      flake.style.setProperty("--glow", [0.6, 0.85, 1][depth]);
      flake.style.setProperty("--fall", fall.toFixed(2) + "s");
      flake.style.setProperty("--sway", (2.6 + random() * 2).toFixed(2) + "s");
      // Délai négatif : la neige tombe déjà à l'ouverture de la page.
      flake.style.setProperty("--delay", (-random() * fall).toFixed(2) + "s");
      snow.appendChild(flake);
    }

    // Avant .shell dans le document : la neige passe derrière le contenu.
    document.body.insertBefore(snow, document.body.firstChild);
  }

  // Écrit le titre en isolant sa première lettre, sur laquelle on
  // accroche le bonnet. Le bonnet est un vrai élément (et non un
  // pseudo-élément) pour pouvoir recevoir les clics de l'easter egg.
  var hat = null;

  function crownTitle(text, isEgg) {
    var title = el.title;
    if (!title || !text) return;

    if (!hat) {
      hat = document.createElement("span");
      hat.className = "hero__hat";
      hat.setAttribute("aria-hidden", "true");
      hat.addEventListener("click", onHatClick);
    }

    var initial = document.createElement("span");
    initial.className = isEgg ? "hero__initial hero__initial--egg" : "hero__initial";
    initial.textContent = text.charAt(0);
    initial.appendChild(hat);

    title.textContent = "";
    title.appendChild(initial);
    title.appendChild(document.createTextNode(text.slice(1)));
  }

  /* Easter egg : cinq clics rapprochés sur le bonnet déclenchent une
     pluie de confettis et un message, pendant quelques secondes. */

  var EGG_CLICKS = 5;
  var EGG_CLICK_GAP = 1500; // ms maximum entre deux clics
  var EGG_DURATION = 8000; // ms
  var EGG_MESSAGE = "Joyeuses fêtes de fin d’année !";
  var CONFETTI_COUNT = 180;
  var CONFETTI_LIFE = 5; // secondes
  var CONFETTI_COLORS = ["#e32a17", "#f5b301", "#2f9e63", "#4a78b5", "#e0559a", "#8a5cd6"];

  var hatClicks = 0;
  var hatTimer = null;
  var eggRunning = false;

  // Deux canons à confettis, en bas à gauche et à droite, tirent vers le
  // centre. Dessiné sur un canvas plein écran, retiré à la fin. La neige
  // n'est pas touchée. Rien si l'utilisateur a réduit les animations.
  function launchConfetti() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var w = window.innerWidth;
    var h = window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var canvas = document.createElement("canvas");
    canvas.className = "confetti";
    canvas.setAttribute("aria-hidden", "true");
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    document.body.appendChild(canvas);

    var pieces = [];
    for (var i = 0; i < CONFETTI_COUNT; i++) {
      var fromLeft = i % 2 === 0;
      pieces.push({
        x: fromLeft ? -10 : w + 10,
        y: h * (0.7 + Math.random() * 0.2),
        vx: (fromLeft ? 1 : -1) * w * (0.15 + Math.random() * 0.8),
        vy: -h * (0.8 + Math.random() * 0.9),
        size: 6 + Math.random() * 6,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 10,
        flip: Math.random() * Math.PI * 2,
        flipSpeed: 4 + Math.random() * 6,
      });
    }

    var start = null;
    var last = null;

    function frame(now) {
      if (start === null) start = last = now;
      var elapsed = (now - start) / 1000;
      // Borné à 0,25 s : si le navigateur ralentit l'affichage, les
      // confettis suivent quand même le temps réel sans faire de bond.
      var dt = Math.min((now - last) / 1000, 0.25);
      last = now;

      ctx.clearRect(0, 0, w, h);
      // Fondu sur la dernière seconde.
      ctx.globalAlpha = Math.max(0, Math.min(1, CONFETTI_LIFE - elapsed));

      pieces.forEach(function (p) {
        p.vx *= Math.exp(-1.1 * dt); // frottement de l'air
        p.vy = Math.min(p.vy + 1.4 * h * dt, 0.4 * h); // gravité, puis chute en papillonnant
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.angle += p.spin * dt;
        p.flip += p.flipSpeed * dt;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);
        ctx.scale(1, Math.cos(p.flip)); // le confetti tourne sur lui-même
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      });

      if (elapsed < CONFETTI_LIFE) window.requestAnimationFrame(frame);
      else canvas.remove();
    }

    window.requestAnimationFrame(frame);
  }

  function playEgg() {
    eggRunning = true;
    var usual = el.title.textContent;
    crownTitle(EGG_MESSAGE, true);
    launchConfetti();

    setTimeout(function () {
      crownTitle(usual);
      eggRunning = false;
    }, EGG_DURATION);
  }

  function onHatClick() {
    if (eggRunning) return;
    clearTimeout(hatTimer);
    hatClicks += 1;

    if (hatClicks >= EGG_CLICKS) {
      hatClicks = 0;
      playEgg();
      return;
    }
    hatTimer = setTimeout(function () {
      hatClicks = 0;
    }, EGG_CLICK_GAP);
  }

  function renderSeason() {
    if (cfg.saison !== "noel") return;
    el.root.setAttribute("data-saison", "noel");
    crownTitle(el.title ? el.title.textContent : "");
    buildSnow();
  }

  /* --- Rendu statique ---------------------------------------- */

  function renderChrome() {
    el.root.setAttribute("data-theme", cfg.theme || "frais");

    setText(el.eyebrow, brand.eyebrow);
    setText(el.title, brand.title);
    setText(el.subtitle, brand.subtitle);
    setText(el.footer, brand.footer);

    var now = new Date();
    if (el.date) {
      el.date.textContent = formatDate(now);
      el.date.setAttribute("datetime", now.toISOString().slice(0, 10));
    }

    if (announcement.show === false) {
      if (el.announcement) el.announcement.remove();
    } else {
      // Sans intitulé, on retire le <strong> plutôt que de le vider :
      // un élément vide laisserait une espace avant le message.
      var labelNode = el.announcementItem.querySelector(".announcement__label");
      if (announcement.label) labelNode.textContent = announcement.label;
      else labelNode.remove();

      setText(el.announcementItem.querySelector(".announcement__body"), announcement.text);
      setupMarquee();
    }
  }

  /* --- Tuiles ------------------------------------------------- */

  function buildTile(app, index) {
    var link = document.createElement("a");
    link.className = "tile";
    link.href = app.url || "#";
    link.style.animationDelay = Math.min(index, 12) * 0.03 + "s";
    // Chaque application s'ouvre à côté du portail, jamais à sa place.
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    var badge = document.createElement("span");
    badge.className = "tile__badge";
    badge.setAttribute("aria-hidden", "true");
    var colors = app.color || [];
    badge.style.backgroundImage =
      "linear-gradient(160deg, " + (colors[0] || "#7b8ea3") + ", " + (colors[1] || "#4b5c70") + ")";
    badge.textContent = app.initials || (app.name || "?").slice(0, 2).toUpperCase();

    var body = document.createElement("div");
    body.className = "tile__body";

    var name = document.createElement("div");
    name.className = "tile__name";

    var label = document.createElement("span");
    label.textContent = app.name || "Sans titre";
    name.appendChild(label);

    // Étiquette facultative (« En travaux », « Nouveau »...).
    if (app.badge) {
      var flag = document.createElement("span");
      flag.className = "tile__flag";
      flag.textContent = app.badge;
      name.appendChild(flag);
    }

    var desc = document.createElement("div");
    desc.className = "tile__desc";
    desc.textContent = app.desc || "";

    body.appendChild(name);
    body.appendChild(desc);
    link.appendChild(badge);
    link.appendChild(body);
    return link;
  }

  function render(query) {
    var needle = normalize(query).trim();
    var visible = needle
      ? apps.filter(function (app) {
          return (
            normalize(app.name).indexOf(needle) !== -1 ||
            normalize(app.desc).indexOf(needle) !== -1
          );
        })
      : apps;

    el.grid.textContent = "";
    visible.forEach(function (app, i) {
      el.grid.appendChild(buildTile(app, i));
    });

    el.count.textContent = "(" + visible.length + ")";

    var nothingFound = needle.length > 0 && visible.length === 0;
    el.empty.hidden = !nothingFound;
    if (nothingFound) el.emptyQuery.textContent = query.trim();
  }

  /* --- Interactions ------------------------------------------- */

  function bind() {
    el.search.addEventListener("input", function (e) {
      render(e.target.value);
    });

    // « / » place le curseur dans la recherche, « Échap » l'efface.
    document.addEventListener("keydown", function (e) {
      var typingElsewhere =
        document.activeElement && document.activeElement !== document.body;

      if (e.key === "/" && !typingElsewhere) {
        e.preventDefault();
        el.search.focus();
      } else if (e.key === "Escape" && document.activeElement === el.search) {
        el.search.value = "";
        render("");
      }
    });
  }

  /* --- Démarrage ---------------------------------------------- */

  renderChrome();
  renderSeason();
  render("");
  bind();
})();
