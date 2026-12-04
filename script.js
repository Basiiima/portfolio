// =============================================================
// NAVIGATION ENTRE LES VUES (sans recharger la page)
// -----------------------------------------------------------
// Principe :
// - Chaque "vue" est une <section class="vue"> dans le HTML.
// - Une seule vue a la classe "vue-active" à la fois (visible).
// - Chaque lien du menu porte un attribut data-view="..." qui
//   correspond à l'id de la vue à afficher au clic.
// =============================================================

// On récupère tous les liens qui doivent changer de vue
const liensNavigation = document.querySelectorAll("[data-view]");

// On récupère toutes les vues disponibles sur la page
const vues = document.querySelectorAll(".vue");

// Fonction qui affiche uniquement la vue demandée
function afficherVue(idVue) {
  vues.forEach((vue) => {
    vue.classList.toggle("vue-active", vue.id === idVue);
  });

  // On remonte en haut de la page à chaque changement de vue,
  // pour ne pas rester scrollé au milieu de l'ancienne vue.
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// On écoute le clic sur chaque lien de navigation
liensNavigation.forEach((lien) => {
  lien.addEventListener("click", (evenement) => {
    evenement.preventDefault(); // empêche le lien d'agir comme un vrai lien
    const idVue = lien.dataset.view;
    afficherVue(idVue);
  });
});


// =============================================================
// FORMULAIRE DE CONTACT
// -------------------------------------------------------------
// Au clic sur "Envoyer le message", on ouvre la messagerie du
// visiteur (Outlook, Gmail, Mail...) avec l'adresse, le sujet et
// le message déjà remplis. Aucun service externe n'est utilisé :
// le visiteur n'a plus qu'à cliquer sur "Envoyer" dans sa messagerie.
// =============================================================

// Adresse qui reçoit les messages (modifiable ici)
const ADRESSE_RECEPTION = "raphael.cochelin1@gmail.com";

const formulaireContact = document.getElementById("formulaire-contact");
const statutContact = document.getElementById("contact-statut");

// Affiche un message sous le formulaire ("ok" = vert, "erreur" = rouge)
function afficherStatut(message, type) {
  statutContact.textContent = message;
  statutContact.className = "statut statut--" + type;
}

if (formulaireContact) {
  formulaireContact.addEventListener("submit", (evenement) => {
    evenement.preventDefault(); // empêche le rechargement de la page

    // Champ piège anti-spam : s'il est rempli, c'est un robot, on ne fait rien
    const donnees = new FormData(formulaireContact);
    if (donnees.get("_honey")) {
      return;
    }

    // Récupération des champs saisis
    const emailExpediteur = donnees.get("email").trim();
    const sujet = donnees.get("sujet").trim();
    const message = donnees.get("message").trim();

    // Corps du mail : le message, puis l'adresse pour pouvoir répondre
    const corps = message + "\n\n---\nAdresse de réponse : " + emailExpediteur;

    // encodeURIComponent protège les accents, espaces et retours à la ligne
    const lien =
      "mailto:" + ADRESSE_RECEPTION +
      "?subject=" + encodeURIComponent("[Portfolio] " + sujet) +
      "&body=" + encodeURIComponent(corps);

    // Ouvre la messagerie du visiteur
    window.location.href = lien;

    afficherStatut(
      "Ta messagerie va s'ouvrir avec le message prêt à envoyer. " +
        "Si rien ne s'ouvre, écris-moi directement à " + ADRESSE_RECEPTION + ".",
      "ok"
    );
  });
}


// =============================================================
// CARROUSEL DE TITRES
// -------------------------------------------------------------
// Fonctionne pour tous les blocs <div class="carrousel"> de la page.
// - Flèches gauche / droite : titre précédent / suivant
// - Touches ← et → du clavier (quand la page du carrousel est affichée)
// - Glissement du doigt sur téléphone ou tablette
// - Points en dessous : cliquer sur un point affiche ce titre
// Après le dernier titre, on revient au premier (et inversement).
// =============================================================
document.querySelectorAll(".carrousel").forEach((carrousel) => {
  const piste = carrousel.querySelector(".carrousel-piste");
  const slides = carrousel.querySelectorAll(".carrousel-slide");
  const boutonPrecedent = carrousel.querySelector(".carrousel-fleche--gauche");
  const boutonSuivant = carrousel.querySelector(".carrousel-fleche--droite");
  const conteneurPoints = carrousel.querySelector(".carrousel-points");

  let indexActuel = 0;

  // On crée un point par titre
  const points = [];
  slides.forEach((slide, index) => {
    const point = document.createElement("button");
    point.type = "button";
    point.className = "carrousel-point";
    point.setAttribute("aria-label", "Aller au titre " + (index + 1));
    point.addEventListener("click", () => afficherSlide(index));
    conteneurPoints.appendChild(point);
    points.push(point);
  });

  // Affiche le titre numéro "index" (avec retour au début / à la fin)
  function afficherSlide(index) {
    indexActuel = (index + slides.length) % slides.length;

    // On décale la piste de 100 % de la largeur par titre
    piste.style.transform = "translateX(-" + indexActuel * 100 + "%)";

    // Le point du titre affiché est mis en évidence
    points.forEach((point, i) => {
      point.classList.toggle("carrousel-point--actif", i === indexActuel);
    });
  }

  boutonPrecedent.addEventListener("click", () => afficherSlide(indexActuel - 1));
  boutonSuivant.addEventListener("click", () => afficherSlide(indexActuel + 1));

  // Clavier : seulement si la page qui contient ce carrousel est visible
  document.addEventListener("keydown", (evenement) => {
    const vue = carrousel.closest(".vue");
    if (!vue || !vue.classList.contains("vue-active")) return;

    if (evenement.key === "ArrowLeft") afficherSlide(indexActuel - 1);
    if (evenement.key === "ArrowRight") afficherSlide(indexActuel + 1);
  });

  // Écran tactile : glisser le doigt vers la gauche ou la droite
  let departX = 0;
  carrousel.addEventListener("touchstart", (evenement) => {
    departX = evenement.touches[0].clientX;
  });
  carrousel.addEventListener("touchend", (evenement) => {
    const difference = evenement.changedTouches[0].clientX - departX;
    if (difference > 50) afficherSlide(indexActuel - 1);
    if (difference < -50) afficherSlide(indexActuel + 1);
  });

  afficherSlide(0);
});


// =============================================================
// CAPTURES D'ÉCRAN : CLIC POUR AGRANDIR
// -------------------------------------------------------------
// Un clic sur une capture d'écran l'affiche à sa taille réelle
// (on peut la faire défiler), un second clic la remet à la taille
// de la page.
// =============================================================
document.querySelectorAll(".capture-outil").forEach((figure) => {
  figure.addEventListener("click", () => {
    figure.classList.toggle("capture-outil--agrandie");
  });
});



// =============================================================
// THÈME HUD : INTERACTIONS AVEC LA SOURIS
// -------------------------------------------------------------
// 1. Un halo lumineux et un petit anneau suivent la souris (avec un
//    léger retard pour un effet fluide).
// 2. Les anneaux de l'accueil et la grille de fond bougent un peu
//    selon la position de la souris (effet de profondeur).
// 3. Les cartes s'éclairent à l'endroit où se trouve la souris.
// 4. L'anneau grossit sur les liens/boutons et se resserre au clic.
// Désactivé sur écran tactile et si l'utilisateur préfère moins
// d'animations.
// =============================================================
(function () {
  const prefereMoinsDAnimations = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ecranTactile = window.matchMedia("(hover: none)").matches;
  if (prefereMoinsDAnimations || ecranTactile) return;

  const racine = document.documentElement;

  // Création des deux éléments décoratifs (halo + anneau)
  const lueur = document.createElement("div");
  lueur.className = "hud-lueur";
  const reticule = document.createElement("div");
  reticule.className = "hud-reticule";
  document.body.append(lueur, reticule);

  // Position réelle de la souris, et positions affichées (qui rattrapent la souris)
  let sourisX = window.innerWidth / 2, sourisY = window.innerHeight / 2;
  let reticuleX = sourisX, reticuleY = sourisY;
  let lueurX = sourisX, lueurY = sourisY;

  document.addEventListener("mousemove", (evenement) => {
    sourisX = evenement.clientX;
    sourisY = evenement.clientY;

    // Position de la souris entre -1 et 1 (sert aux effets de profondeur en CSS)
    racine.style.setProperty("--px", ((sourisX / window.innerWidth) * 2 - 1).toFixed(3));
    racine.style.setProperty("--py", ((sourisY / window.innerHeight) * 2 - 1).toFixed(3));

    lueur.classList.add("hud-visible");
    reticule.classList.add("hud-visible");

    // L'anneau grossit au-dessus d'un élément cliquable
    const cible = evenement.target.closest("a, button, .capture-outil, .carrousel-points span");
    reticule.classList.toggle("hud-cible", Boolean(cible));

    // Halo dans la carte survolée
    const carte = evenement.target.closest(".carte-texte, .cv-carte");
    if (carte) {
      const zone = carte.getBoundingClientRect();
      carte.style.setProperty("--mx", (sourisX - zone.left) + "px");
      carte.style.setProperty("--my", (sourisY - zone.top) + "px");
    }
  });

  // La souris quitte la fenêtre : on cache les effets
  document.addEventListener("mouseleave", () => {
    lueur.classList.remove("hud-visible");
    reticule.classList.remove("hud-visible");
  });

  document.addEventListener("mousedown", () => reticule.classList.add("hud-clic"));
  document.addEventListener("mouseup", () => reticule.classList.remove("hud-clic"));

  // Boucle d'animation : le halo et l'anneau rattrapent doucement la souris
  function animer() {
    reticuleX += (sourisX - reticuleX) * 0.25;
    reticuleY += (sourisY - reticuleY) * 0.25;
    lueurX += (sourisX - lueurX) * 0.08;
    lueurY += (sourisY - lueurY) * 0.08;
    reticule.style.translate = reticuleX + "px " + reticuleY + "px";
    lueur.style.translate = lueurX + "px " + lueurY + "px";
    requestAnimationFrame(animer);
  }
  animer();
})();
