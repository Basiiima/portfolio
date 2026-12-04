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

