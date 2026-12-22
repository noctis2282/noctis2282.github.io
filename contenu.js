/* ============================================================
   LE CONTENU DU SITE : c'est le seul fichier à modifier
   pour ajouter un avis.
   ============================================================ */

const REGLAGES = {
  // Adresse affichée sur la page Support
  emailSupport: "noctis.pro8@gmail.com",

  // Adresse d'envoi donnée par le service de newsletter (vide = inscriptions pas encore ouvertes)
  newsletter: { action: "https://57ac6d91.sibforms.com/serve/MUIFAP1f0T55fevzWmxP_Q8x3XWdo8dMUs82bgm5n2qV845tfZMGRNC5W69UHpUd-_BratcahfCu0EWT56rZZHl87OiCKFoGPkpMCX8cTe1EjZiwp4Fa18DXZWM4LEW5J407DIP3kIbCytBRIUGISTH0kBAdXFvLVizI4oYxAHryKt_nKbWS9MynqebMpyslrsPdc96SVg2xJ2nz9Q==", champEmail: "EMAIL" },

  // Liens vers les réseaux (vide = non affiché)
  reseaux: { YouTube: "https://www.youtube.com/channel/UCKuwUQChuojGqV4KED-d1vg", Instagram: "", TikTok: "https://www.tiktok.com/@noctis2282" }
};

/* Un avis :
   type        "film", "serie", "anime" ou "musique"
   titre       le titre de l'œuvre
   auteur      réalisateur, studio ou artiste
   annee       année de sortie
   date        date de publication, AAAA-MM-JJ (le plus récent passe en premier ;
               à date égale, c'est l'ordre de cette liste)
   image       "images/nom-du-fichier.jpg" (vide = visuel Noctis automatique)
   synopsis    l'histoire en quelques lignes
   avis        ton avis (ligne vide = nouveau paragraphe)
   recommande  true ou false
   pour        à qui tu le recommandes
*/
const AVIS = [
];
