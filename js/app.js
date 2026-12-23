lucide.createIcons();

// Вставте сюди URL вашого розгорнутого Google Apps Script Web App (/exec)
const GOOGLE_SHEETS_WEBHOOK_URL = "https://script.google.com/macros/s/AKfycbyXoCYNifnW-_HzWPz3Irvx5F7OcrjZWPf0Y2TD6t8g8RnnFnJkqHNMk-bqiUt_VFXu/exec";

function toggleMobileMenu() {
  const menu = document.getElementById("mobile-menu");
  if (menu) menu.classList.toggle("hidden");
}

function collectOrderPayload() {
  const mode = document.getElementById("sum-mode")?.textContent || "";
  const product = document.getElementById("sum-product")?.textContent || "";
  const width = document.getElementById("input-width")?.value || "";
  const height = document.getElementById("input-height")?.value || "";
  const unit = typeof currentUnit !== "undefined" ? currentUnit : "м";
  const qty = document.getElementById("input-qty")?.value || "1";
  const areaOne = document.getElementById("sum-area-one")?.textContent || "";
  const areaTotal = document.getElementById("sum-area-total")?.textContent || "";
  const perimOne = document.getElementById("sum-perim-one")?.textContent || "";
  const perimTotal = document.getElementById("sum-perim-total")?.textContent || "";
  const baseCost = document.getElementById("sum-base-cost")?.textContent || "";
  const extraCost = document.getElementById("sum-extra-cost")?.textContent || "";
  const total = document.getElementById("sum-total")?.textContent || "0";

  const extras = [];
  const eyeletsChecked = Boolean(document.getElementById("opt-eyelets")?.checked);
  const eyeletsBadge = document.getElementById("eyelets-count-badge")?.textContent || "";
  if (eyeletsChecked) extras.push(`люверси ${eyeletsBadge}`.trim());
  if (document.getElementById("opt-hemming")?.checked) extras.push("проклейка/підгин");
  if (document.getElementById("opt-lamination")?.checked) extras.push("ламінація");
  if (document.getElementById("opt-stretcher")?.checked) extras.push("підрамник");

  return {
    createdAt: new Date().toISOString(),
    brand: "КАРІН",
    name: document.getElementById("order-name")?.value?.trim() || "",
    phone: document.getElementById("order-phone")?.value?.trim() || "",
    layoutUrl: document.getElementById("order-layout-url")?.value?.trim() || "",
    comment: document.getElementById("order-comment")?.value?.trim() || "",
    mode,
    product,
    size: `${width}×${height} ${unit}`,
    qty: Number(qty),
    areaOne,
    areaTotal,
    perimOne,
    perimTotal,
    extras: extras.join(", "),
    baseCost,
    extraCost,
    total
  };
}

function openOrderModal() {
  const data = collectOrderPayload();
  const extrasStr = data.extras ? ` | Опції: ${data.extras}` : "";
  const summaryEl = document.getElementById("modal-summary-text");
  if (summaryEl) {
    summaryEl.textContent = `${data.mode} — ${data.product}, розмір: ${data.size}, кількість: ${data.qty} шт${extrasStr}. Сума: ${data.total} ₴.`;
  }

  const modal = document.getElementById("order-modal");
  if (modal) {
    modal.classList.remove("hidden");
    modal.classList.add("flex");
  }
}

function closeOrderModal() {
  const modal = document.getElementById("order-modal");
  if (modal) {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  const msgEl = document.getElementById("toast-message");
  if (!toast || !msgEl) return;
  msgEl.textContent = msg;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 4000);
}

async function sendOrderToGoogleSheets(payload) {
  if (!GOOGLE_SHEETS_WEBHOOK_URL) {
    console.warn("GOOGLE_SHEETS_WEBHOOK_URL не налаштовано. Дані замовлення:", payload);
    return;
  }

  await fetch(GOOGLE_SHEETS_WEBHOOK_URL, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
}

async function handleOrderSubmit(e) {
  e.preventDefault();
  const submitBtn = e.target.querySelector('button[type="submit"]');
  if (submitBtn) submitBtn.disabled = true;

  const payload = collectOrderPayload();

  try {
    await sendOrderToGoogleSheets(payload);
    closeOrderModal();
    showToast(
      GOOGLE_SHEETS_WEBHOOK_URL
        ? "Замовлення прийнято! Менеджер скоро зв’яжеться з вами!"
        : "Замовлення прийнято локально (додайте URL webhook у js/app.js для Google Таблиці)."
    );
    e.target.reset();
  } catch (err) {
    console.error("Помилка відправки в Google Sheets:", err);
    showToast("Не вдалося відправити заявку. Спробуйте ще раз або зателефонуйте.");
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
}

function handleContactSubmit(e) {
  e.preventDefault();
  showToast("Повідомлення відправлено! Дякуємо за звернення.");
  e.target.reset();
}
