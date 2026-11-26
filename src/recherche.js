import { chargerUtilisateurs } from "./charger.js";
import { simulerFetch } from "../outils/simulerFetch.js";

// ---------- 1. La fonction de recherche (nom, prénom, filière) ----------
export async function rechercher(terme, liste, base) {
  // Minuscules + sans accents : "Aïcha" = "aicha", "Génie" = "genie"
  const normaliser = (texte) =>
    String(texte ?? "")
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase()
      .trim();

  const motif = normaliser(terme);

  const correspond = ({ prenom, nom, filiere }) =>
    [prenom, nom, filiere, `${prenom} ${nom}`, `${nom} ${prenom}`].some(
      (champ) => normaliser(champ).includes(motif)
    );

  const utilisateurs = await chargerUtilisateurs(208, base);

  return {
    etudiants: liste.filter(correspond),
    utilisateurs: utilisateurs.filter(correspond),
  };
}

// ---------- 2. Le bouton « Rechercher » (seulement dans le navigateur) ----------
if (typeof document !== "undefined") {
  const formulaire = document.querySelector("#recherche form");
  const champ = document.querySelector("#champ-recherche");
  const conteneur = document.querySelector("#liste-etudiants");

  // Charger la liste des étudiants avec le vrai fetch, puis passer à l'API simulée
  const reponse = await fetch("data/etudiants.json");
  const etudiants = await reponse.json();
  globalThis.fetch = simulerFetch;

  // Afficher une liste d'étudiants sous forme de cartes
  const afficher = (resultats) => {
    conteneur.replaceChildren();

    if (resultats.length === 0) {
      conteneur.textContent = "Aucun étudiant trouvé.";
      return;
    }

    for (const { prenom, nom, filiere, note } of resultats) {
      const carte = document.createElement("article");
      const titre = document.createElement("h3");
      titre.textContent = `${prenom} ${nom}`;
      const ligneFiliere = document.createElement("p");
      ligneFiliere.textContent = `Filière : ${filiere}`;
      const ligneNote = document.createElement("p");
      ligneNote.textContent = `Note : ${note}`;
      carte.append(titre, ligneFiliere, ligneNote);
      conteneur.append(carte);
    }
  };

  // Clic sur « Rechercher » (ou touche Entrée dans le champ)
  formulaire.addEventListener("submit", async (evenement) => {
    evenement.preventDefault(); // empêche le rechargement de la page
    const { etudiants: trouves } = await rechercher(champ.value, etudiants);
    afficher(trouves);
  });

  afficher(etudiants);
}