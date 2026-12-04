function mountPortalPanel(): void {
  const main = document.querySelector("main");
  const title = main?.querySelector("h1")?.textContent?.trim();

  if (!main || !title || document.getElementById("better-esilv-panel")) {
    return;
  }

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

mountPortalPanel();