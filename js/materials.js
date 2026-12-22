const PRICE_CONFIG = window.PRICE_CONFIG;
const materialsGrid = document.getElementById("materialsGrid");

function renderMaterialsPage() {
  if (!materialsGrid || !PRICE_CONFIG || !Array.isArray(PRICE_CONFIG.materials)) return;

  const currency = PRICE_CONFIG.currency || "грн";

  materialsGrid.innerHTML = PRICE_CONFIG.materials
    .map((m) => {
      const desc =
        m.description ||
        "Підходить для реклами, вивісок та оформлення торгових точок.";
      const note = m.warranty || m.usage || "Друк до 1440 dpi";
      const imgSrc = m.image || "assets/karin-logo.svg";

      return `
        <article class="material-card">
          <div class="material-card__media">
            <img
              src="${imgSrc}"
              alt="${m.name}"
              class="material-card__img"
              loading="lazy"
              onerror="this.closest('.material-card__media').classList.add('is-fallback'); this.src='assets/karin-logo.svg';"
            />
          </div>
          <div class="material-card__top">
            <h3>${m.name}</h3>
            <span class="material-price">${m.pricePerM2} ${currency}/м²</span>
          </div>
          <p class="muted">${desc}</p>
          <div class="material-meta">${note}</div>
          <a href="index.html?material=${encodeURIComponent(m.id)}" class="btn-secondary material-select-btn">
            Обрати в калькуляторі
          </a>
        </article>
      `;
    })
    .join("");
}

renderMaterialsPage();