import type { Matiere, Unite, Evaluation } from "../types/notes";

function mountPortalPanel(): void {
  const main = document.querySelector("main") ?? document.body;
  const title = document.querySelector("h1")?.textContent?.trim() || "Portail DVHE";

  if (document.getElementById("better-esilv-panel")) return;

  const panel = document.createElement("section");
  panel.id = "better-esilv-panel";

  // Le HTML est fixe. Les données de la page sont ajoutées comme texte.
  panel.innerHTML = `
    <h2>Mon espace</h2>
    <p class="better-esilv-page-title"></p>
  `;

  const pageTitle = panel.querySelector(".better-esilv-page-title");
  if (pageTitle) pageTitle.textContent = title;

  main.prepend(panel);
}

async function lirePagePortail(chemin: string): Promise<Document> {
  const url = new URL(chemin, location.origin);

  if (url.origin !== location.origin) {
    throw new Error("Cette page est sur une autre origine.");
  }

  const reponse = await fetch(url, {
    credentials: "same-origin",
    mode: "same-origin",
  });

  if (!reponse.ok) {
    throw new Error(`Le portail a répondu avec le statut ${reponse.status}.`);
  }

  return new DOMParser().parseFromString(await reponse.text(), "text/html");
}

async function main(): Promise<void> {
  mountPortalPanel();

  const panel = document.getElementById("better-esilv-panel");
  if (!panel) return;

  const statut = document.createElement("p");
  statut.textContent = "Chargement de la page des notes…";
  panel.append(statut);

  try {
    const pageNotes = await lirePagePortail("/?my=marks");
    const unites = pageNotes.querySelectorAll(".dd-unite-student");
    const liste = document.createElement("ol");

    const unitesExtraites: Unite[] = [];
    for (const unite of unites) {
      const entete = unite.querySelector(":scope > .dd-handle");
      const matieres = unite.querySelector(":scope > .dd-list");

      if (!entete) continue;

      let titre = Array.from(entete.childNodes)
        .filter(node => node.nodeType === Node.TEXT_NODE)
        .map(node => node.textContent?.trim() ?? "")
        .filter(texte => texte.length > 0)
        .join(" ");

      if (!titre) continue;

      const texteEntete = entete.textContent ?? "";

      const noteFinale = texteEntete.match(/Note finale\s*:\s*(\d+(?:[.,]\d+)?)/i);
      const moyennePromo = texteEntete.match(/Moyenne de la promo\s*:\s*(\d+(?:[.,]\d+)?)/i);

      const uniteExtraite: Unite = {
        nom: titre,
        matieres: [],
        moyenne: noteFinale ? Number(noteFinale[1].replace(",", ".")) : null,
        moyennePromo: moyennePromo ? Number(moyennePromo[1].replace(",", ".")) : null,
      };

      if (matieres) {
        const titresMatieres = matieres.querySelectorAll(":scope > .dd-module");
        for (const matiere of titresMatieres) {
          const enteteMatiere = matiere.querySelector(":scope > .dd-handle");
          if (!enteteMatiere) continue;

          const titreMatiere = Array.from(enteteMatiere.childNodes)
            .filter(node => node.nodeType === Node.TEXT_NODE)
            .map(node => node.textContent?.trim() ?? "")
            .filter(texte => texte.length > 0)
            .join(" ");

          if (titreMatiere) {
            const nomMatiere = titreMatiere.trim().replace(/^\S+\s+/, "");
            const codeMatiere = titreMatiere.trim().match(/^(\S+)(?=\s|$)/)?.[1] ?? "";

            const texteNote =
              enteteMatiere.querySelector(".publication.badge.badge-info")
                ?.textContent?.trim() ?? "";

            const note = texteNote.match(/^(\d+(?:[.,]\d+)?)\s*\/\s*(\d+(?:[.,]\d+)?)$/);

            const promo = (enteteMatiere.textContent ?? "")
              .match(/Moyenne de la promo\s*:\s*(\d+(?:[.,]\d+)?)/i);

            const moyenne = note ? Number(note[1].replace(",", ".")) : null;
            const moyennePromo = promo ? Number(promo[1].replace(",", ".")) : null;

            const evaluations: Evaluation[] = [];
            const listeEvaluations = matiere.querySelector(":scope > .dd-list");

            const elementsEvaluations =
              listeEvaluations?.querySelectorAll(":scope > .dd-item") ?? [];


            for (const evaluation of elementsEvaluations) {
              const enteteEvaluation = evaluation.querySelector(":scope > .dd-handle");
              if (!enteteEvaluation) continue;

              const titreEvaluation = Array.from(enteteEvaluation.childNodes)
                .filter(node => node.nodeType === Node.TEXT_NODE)
                .map(node => node.textContent?.trim() ?? "")
                .filter(texte => texte.length > 0)
                .join(" ");

              if (titreEvaluation) {
                const nomEvaluation = titreEvaluation.trim().replace(/^\S+\s+/, "");
                const codeEvaluation = titreEvaluation.trim().match(/^(\S+)(?=\s|$)/)?.[1] ?? "";

                const texteNote =
                  enteteEvaluation.querySelector(".publication.badge.badge-info")
                    ?.textContent?.trim() ?? "";

                const note = texteNote.match(/^(\d+(?:[.,]\d+)?)\s*\/\s*(\d+(?:[.,]\d+)?)$/);

                const promo = (enteteEvaluation.textContent ?? "")
                  .match(/Moyenne de la promo\s*:\s*(\d+(?:[.,]\d+)?)/i);

                const grade = note ? Number(note[1].replace(",", ".")) : null;
                const moyennePromo = promo ? Number(promo[1].replace(",", ".")) : null;

                evaluations.push({
                  code: codeEvaluation,
                  nom: nomEvaluation,
                  grade: grade,
                  moyennePromo: moyennePromo,
                  bareme: note ? Number(note[2].replace(",", ".")) : null,
                });
              }
            }

            uniteExtraite.matieres.push({
              code: codeMatiere,
              nom: nomMatiere,
              moyenne: moyenne,
              moyennePromo: moyennePromo,
              evaluations: evaluations,
            });
          }
        }
      }

      unitesExtraites.push(uniteExtraite);
    }

    for (const unite of unitesExtraites) {
      const itemUnite = document.createElement("li");
      itemUnite.textContent = `${unite.nom} ${unite.moyenne ? ` - Moyenne: ${unite.moyenne}/20` : ""}`;

      if (unite.matieres.length > 0) {
        const listeMatieres = document.createElement("ul");
        for (const matiere of unite.matieres) {
          const itemMatiere = document.createElement("li");
          itemMatiere.textContent = `${matiere.nom} ${matiere.moyenne ? ` - Moyenne: ${matiere.moyenne}/20` : ""}`;

          const listeEvaluations = document.createElement("ul");
          for (const evaluation of matiere.evaluations) {
            const itemEvaluation = document.createElement("li");
            itemEvaluation.textContent = `${evaluation.nom} ${evaluation.grade ? ` - Note: ${evaluation.grade}/${evaluation.bareme}` : ""}`;
            listeEvaluations.append(itemEvaluation);
          }
          itemMatiere.append(listeEvaluations);

          listeMatieres.append(itemMatiere);
        }
        itemUnite.append(listeMatieres);
      }

      liste.append(itemUnite);
    }

    if (!liste.childElementCount) {
      statut.textContent = "Aucun titre d’unité trouvé.";
      return;
    }

    statut.textContent = `${liste.childElementCount} unité(s) affichée(s).`;
    panel.append(liste);
  } catch (error) {
    statut.textContent = "Impossible de charger la page des notes.";
    console.error("[Better ESILV] Chargement des notes", error);
  }
}

if (location.origin === "https://my.devinci.fr") {
  void main();
}
