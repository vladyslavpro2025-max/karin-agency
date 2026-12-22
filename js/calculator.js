const PRICE_CONFIG = window.PRICE_CONFIG;

const materialSelect = document.getElementById("material");
const unitSelect = document.getElementById("unit");
const widthInput = document.getElementById("width");
const heightInput = document.getElementById("height");
const qtyInput = document.getElementById("qty");
const dpiSelect = document.getElementById("dpi");

const optEyelets = document.getElementById("opt-eyelets");
const optHem = document.getElementById("opt-hem");
const optLamination = document.getElementById("opt-lamination");

const previewBox = document.getElementById("previewBox");
const previewLabel = document.getElementById("previewLabel");
const areaOut = document.getElementById("areaOut");
const totalOut = document.getElementById("totalOut");
const orderBtn = document.getElementById("orderBtn");

const STORAGE_KEY = "karin_order_draft";

function initMaterials() {
  if (!materialSelect || !PRICE_CONFIG || !Array.isArray(PRICE_CONFIG.materials)) {
    console.error("PRICE_CONFIG не завантажився. Перевірте підключення js/price.js");
    return;
  }

  materialSelect.innerHTML = PRICE_CONFIG.materials
    .map(
      (m) =>
        `<option value="${m.id}">${m.name} — ${m.pricePerM2} ${PRICE_CONFIG.currency || "грн"}/м²</option>`
    )
    .join("");

  const urlMaterial = new URLSearchParams(window.location.search).get("material");
  if (urlMaterial && PRICE_CONFIG.materials.some((m) => m.id === urlMaterial)) {
    materialSelect.value = urlMaterial;
  }
}

function toMeters(value, unit) {
  const num = Math.max(0, Number(value) || 0);
  return unit === "cm" ? num / 100 : num;
}

function updatePreview(wMeters, hMeters) {
  if (!previewBox || !previewLabel) return;

  if (wMeters <= 0 || hMeters <= 0) {
    previewBox.style.width = "160px";
    previewBox.style.height = "100px";
    previewLabel.textContent = "Вкажіть розміри";
    return;
  }

  const maxW = 280;
  const maxH = 180;
  const ratio = wMeters / hMeters;

  let w = maxW;
  let h = w / ratio;
  if (h > maxH) {
    h = maxH;
    w = h * ratio;
  }

  previewBox.style.width = `${Math.max(48, Math.round(w))}px`;
  previewBox.style.height = `${Math.max(36, Math.round(h))}px`;
  previewLabel.textContent = `${wMeters.toFixed(2)} × ${hMeters.toFixed(2)} м`;
}

function getFinishingList() {
  const items = [];
  if (optEyelets?.checked) items.push("Люверси / проклейка");
  if (optHem?.checked) items.push("Підсилення краю");
  if (optLamination?.checked) items.push("Ламінація");
  return items.length ? items.join(", ") : "Без обробки";
}

function getCalculationData() {
  const w = toMeters(widthInput?.value, unitSelect?.value);
  const h = toMeters(heightInput?.value, unitSelect?.value);
  const qty = Math.max(1, parseInt(qtyInput?.value, 10) || 1);
  const dpi = Number(dpiSelect?.value) || 720;

  const minArea = Number(PRICE_CONFIG.minAreaM2) || 0;
  const rawArea = w * h;
  const billableArea = rawArea > 0 ? Math.max(rawArea, minArea) : 0;
  const perimeter = 2 * (w + h);

  const material =
    PRICE_CONFIG.materials.find((m) => m.id === materialSelect?.value) ||
    PRICE_CONFIG.materials[0];
  const dpiFactor = PRICE_CONFIG.dpiMultiplier?.[dpi] || 1;

  let finishingPerUnit = 0;
  if (optEyelets?.checked) {
    finishingPerUnit += perimeter * (Number(PRICE_CONFIG.finishing?.eyeletsPerMeter) || 0);
  }
  if (optHem?.checked) {
    finishingPerUnit += perimeter * (Number(PRICE_CONFIG.finishing?.hemPerMeter) || 0);
  }
  if (optLamination?.checked) {
    finishingPerUnit += billableArea * (Number(PRICE_CONFIG.finishing?.laminationPerM2) || 0);
  }

  const unitPrice = billableArea * (Number(material.pricePerM2) || 0) * dpiFactor + finishingPerUnit;
  const total = Math.round(unitPrice * qty);

  return {
    materialName: material.name,
    sizeText: `${w.toFixed(2)} × ${h.toFixed(2)} м`,
    qty,
    dpi,
    finishingText: getFinishingList(),
    areaText: `${(rawArea * qty).toFixed(2)} м²`,
    total,
    currency: PRICE_CONFIG.currency || "грн"
  };
}

function calculate() {
  if (!PRICE_CONFIG) return;

  const w = toMeters(widthInput?.value, unitSelect?.value);
  const h = toMeters(heightInput?.value, unitSelect?.value);
  updatePreview(w, h);

  const data = getCalculationData();
  if (areaOut) areaOut.textContent = data.areaText;
  if (totalOut) totalOut.textContent = `${data.total.toLocaleString("uk-UA")} ${data.currency}`;
}

function initNavigation() {
  const links = document.querySelectorAll("[data-page]");
  const pages = document.querySelectorAll(".page");
  if (!links.length || !pages.length) return;

  links.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.page;
      pages.forEach((p) => p.classList.toggle("is-active", p.id === `page-${target}`));
      links.forEach((b) => b.classList.toggle("is-active", b.dataset.page === target));
    });
  });
}

initMaterials();
initNavigation();

[
  materialSelect,
  unitSelect,
  widthInput,
  heightInput,
  qtyInput,
  dpiSelect,
  optEyelets,
  optHem,
  optLamination
].forEach((el) => {
  el?.addEventListener("input", calculate);
  el?.addEventListener("change", calculate);
});

orderBtn?.addEventListener("click", () => {
  const draft = getCalculationData();
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch (_) {
    // Ігноруємо обмеження сховища, оскільки параметри дублюються в URL
  }

  const params = new URLSearchParams({
    material: draft.materialName,
    size: draft.sizeText,
    qty: String(draft.qty),
    dpi: String(draft.dpi),
    finishing: draft.finishingText,
    area: draft.areaText,
    total: String(draft.total),
    currency: draft.currency
  });

  window.location.href = `order.html?${params.toString()}`;
});

calculate();