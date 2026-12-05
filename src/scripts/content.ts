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
    const element = pageNotes.querySelector(".dd-handle");

    if (!element) {
      statut.textContent = "Aucun élément trouvé.";
      return;
    }

    const brut = document.createElement("pre");
    brut.style.whiteSpace = "pre-wrap";
    element.childNodes.forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const text = child.textContent?.trim();
        if (text) {
          brut.append(`${text}\n`);
        }
      }
    });

    panel.append(brut);
  } catch (error) {
    statut.textContent = "Impossible de charger la page des notes.";
    console.error("[Better ESILV] Chargement des notes", error);
  }
}

if (location.origin === "https://my.devinci.fr") {
  void main();
}
