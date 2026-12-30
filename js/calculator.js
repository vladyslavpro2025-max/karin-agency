const EYELET_ALLOWED_IDS = new Set(["banner-cast", "banner-laminated", "banner-mesh"]);

function isEyeletsAllowed(material) {
  return Boolean(material && EYELET_ALLOWED_IDS.has(material.id));
}

let currentUnit = "m";

function getModeConfig(modeId) {
  const cfg = window.PRICE_CONFIG;
  if (!cfg || !Array.isArray(cfg.modes)) return null;
  return cfg.modes.find((m) => m.id === modeId) || cfg.modes[0];
}

function getSelectedMaterial() {
  const modeRadio = document.querySelector('input[name="quality"]:checked');
  const mode = getModeConfig(modeRadio ? modeRadio.value : "360");
  const matRadio = document.querySelector('input[name="product"]:checked');
  const materials = mode ? mode.materials : [];
  return (
    materials.find((m) => m.id === (matRadio ? matRadio.value : "")) ||
    materials[0] || { id: "", name: "—", pricePerM2: 0, category: "banner" }
  );
}

function renderMaterialCards(preferredId) {
  const grid = document.getElementById("product-grid");
  if (!grid) return;

  const modeRadio = document.querySelector('input[name="quality"]:checked');
  const mode = getModeConfig(modeRadio ? modeRadio.value : "360");
  if (!mode) return;

  const prevSelected =
    preferredId ||
    (document.querySelector('input[name="product"]:checked') || {}).value;
  const activeId = mode.materials.some((m) => m.id === prevSelected)
    ? prevSelected
    : mode.materials[0]?.id;

  grid.innerHTML = mode.materials
    .map(
      (m) => `
      <label class="cursor-pointer relative">
        <input type="radio" name="product" value="${m.id}" class="peer sr-only" ${
          m.id === activeId ? "checked" : ""
        } onchange="calculate()">
        <div class="p-4 rounded-xl border-2 border-slate-200 peer-checked:border-brand-600 peer-checked:bg-brand-50/60 hover:border-brand-300 transition-all h-full">
          <div class="flex justify-between items-start gap-2 mb-1">
            <span class="font-bold text-navy-900 text-sm">${m.name}</span>
            <span class="text-xs font-bold text-brand-600 bg-brand-100 px-2 py-0.5 rounded whitespace-nowrap">${m.pricePerM2} ₴/м²</span>
          </div>
          <p class="text-xs text-slate-500">${m.description}</p>
        </div>
      </label>
    `
    )
    .join("");
}

function syncFinishingAvailability(material) {
  const isBanner = isEyeletsAllowed(material);
  const optEyelets = document.getElementById("opt-eyelets");
  const eyeletsLabel = document.getElementById("eyelets-wrapper");
  const eyeletsHint = document.getElementById("eyelets-hint");

  if (optEyelets) {
    optEyelets.disabled = !isBanner;
    if (!isBanner) optEyelets.checked = false;
  }
  if (eyeletsLabel) {
    eyeletsLabel.classList.toggle("is-disabled", !isBanner);
  }
  if (eyeletsHint) {
    eyeletsHint.textContent = isBanner
      ? "Металеві кільця по периметру через кожні 30 см (5 ₴ / шт)."
      : "Люверси набиваються лише на банер литий, банер ламінований та банерну сітку.";
  }
}

function setUnit(unit) {
  if (currentUnit === unit) return;
  const wInput = document.getElementById("input-width");
  const hInput = document.getElementById("input-height");
  let w = parseFloat(wInput.value) || 0;
  let h = parseFloat(hInput.value) || 0;

  if (unit === "cm") {
    wInput.value = Math.round(w * 100);
    hInput.value = Math.round(h * 100);
    wInput.step = "1";
    hInput.step = "1";
    document.getElementById("unit-cm").className =
      "px-3 py-1 rounded-md text-xs font-semibold transition-all bg-white text-brand-600 shadow-sm";
    document.getElementById("unit-m").className =
      "px-3 py-1 rounded-md text-xs font-semibold transition-all text-slate-600";
  } else {
    wInput.value = (w / 100).toFixed(2);
    hInput.value = (h / 100).toFixed(2);
    wInput.step = "0.1";
    hInput.step = "0.1";
    document.getElementById("unit-m").className =
      "px-3 py-1 rounded-md text-xs font-semibold transition-all bg-white text-brand-600 shadow-sm";
    document.getElementById("unit-cm").className =
      "px-3 py-1 rounded-md text-xs font-semibold transition-all text-slate-600";
  }

  currentUnit = unit;
  document.querySelectorAll(".unit-label").forEach((el) => (el.textContent = unit));
  calculate();
}

function calcEyeletsCount(perimeterMeters) {
  if (perimeterMeters <= 0) return 0;
  const step = window.PRICE_CONFIG?.finishing?.eyeletsStepM || 0.3;
  return Math.max(4, Math.round(perimeterMeters / step));
}

function calculate() {
  const cfg = window.PRICE_CONFIG;
  if (!cfg || !document.getElementById("product-grid")) return;

  const modeRadio = document.querySelector('input[name="quality"]:checked');
  const mode = getModeConfig(modeRadio ? modeRadio.value : "360");
  const material = getSelectedMaterial();

  syncFinishingAvailability(material);

  let rawW = Math.max(0.01, parseFloat(document.getElementById("input-width").value) || 0);
  let rawH = Math.max(0.01, parseFloat(document.getElementById("input-height").value) || 0);
  const qty = Math.max(1, parseInt(document.getElementById("input-qty").value, 10) || 1);

  const wM = currentUnit === "cm" ? rawW / 100 : rawW;
  const hM = currentUnit === "cm" ? rawH / 100 : rawH;

  const areaOne = wM * hM;
  const areaTotal = areaOne * qty;
  const perimOne = 2 * (wM + hM);
  const perimTotal = perimOne * qty;

  const baseCost = Math.round(areaTotal * material.pricePerM2);

  let extraCost = 0;
  const optEyelets = document.getElementById("opt-eyelets");
  const eyeletsPrice = cfg.finishing.eyeletsPrice || 5;
  const eyeletsCountOne =
    optEyelets && optEyelets.checked && isEyeletsAllowed(material)
      ? calcEyeletsCount(perimOne)
      : 0;
  const eyeletsCountTotal = eyeletsCountOne * qty;

  if (eyeletsCountTotal > 0) extraCost += eyeletsCountTotal * eyeletsPrice;
  if (document.getElementById("opt-hemming")?.checked) extraCost += perimTotal * (cfg.finishing.hemPerMeter || 35);
  if (document.getElementById("opt-lamination")?.checked) extraCost += areaTotal * (cfg.finishing.laminationPerM2 || 120);
  if (document.getElementById("opt-stretcher")?.checked) extraCost += perimTotal * (cfg.finishing.stretcherPerMeter || 180);
  extraCost = Math.round(extraCost);

  const totalCost = baseCost + extraCost;

  document.getElementById("sum-mode").textContent = mode ? mode.label : "360 DPI";
  document.getElementById("sum-product").textContent = material.name;
  document.getElementById("sum-area-one").textContent = areaOne.toFixed(2);
  document.getElementById("sum-area-total").textContent = areaTotal.toFixed(2);
  document.getElementById("sum-perim-one").textContent = perimOne.toFixed(2);
  document.getElementById("sum-perim-total").textContent = perimTotal.toFixed(2);
  document.getElementById("sum-base-cost").textContent = baseCost.toLocaleString("uk-UA") + " ₴";
  document.getElementById("sum-extra-cost").textContent = extraCost.toLocaleString("uk-UA") + " ₴";
  document.getElementById("sum-total").textContent = totalCost.toLocaleString("uk-UA");

  const eyeletsBadge = document.getElementById("eyelets-count-badge");
  if (eyeletsBadge) {
    if (eyeletsCountOne > 0) {
      eyeletsBadge.textContent = `${eyeletsCountOne} шт/виріб (${eyeletsCountTotal} всього)`;
      eyeletsBadge.classList.remove("hidden");
    } else {
      eyeletsBadge.classList.add("hidden");
    }
  }

  updatePreviewBox(wM, hM, rawW, rawH, areaOne);
}

function updatePreviewBox(wM, hM, rawW, rawH, areaOne) {
  const box = document.getElementById("preview-box");
  if (!box) return;
  const maxW = 220;
  const maxH = 110;
  const ratio = wM / hM;

  let dispW, dispH;
  if (ratio >= maxW / maxH) {
    dispW = maxW;
    dispH = Math.max(36, maxW / ratio);
  } else {
    dispH = maxH;
    dispW = Math.max(54, maxH * ratio);
  }

  box.style.width = dispW + "px";
  box.style.height = dispH + "px";
  document.getElementById("preview-width-label").textContent = `${rawW} ${currentUnit}`;
  document.getElementById("preview-height-label").textContent = `${rawH} ${currentUnit}`;
  document.getElementById("preview-area-text").textContent = `${areaOne.toFixed(2)} м²`;
}

function onQualityChange() {
  renderMaterialCards();
  calculate();
}

// Ініціалізація з URL-параметрів (?mode=360&material=banner-cast)
(function initCalculatorFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const urlMode = params.get("mode");
  const urlMaterial = params.get("material");

  if (urlMode) {
    const modeRadio = document.querySelector(`input[name="quality"][value="${urlMode}"]`);
    if (modeRadio) modeRadio.checked = true;
  }

  renderMaterialCards(urlMaterial || "banner-cast");
  calculate();
})();
