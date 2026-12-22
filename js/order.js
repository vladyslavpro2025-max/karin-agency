const STORAGE_KEY = "karin_order_draft";
const SHEETS_WEBHOOK_URL =
  "https://script.google.com/macros/s/AKfycbyKqA4MJall2wQUyHNCbz1iR4BF1pH_F11rgkJXc518amScboyB6juEy4Ylv_5k3tQ/exec";

function getOrderData() {
  const params = new URLSearchParams(window.location.search);
  if (params.has("total") || params.has("material")) {
    return {
      materialName: params.get("material") || "—",
      sizeText: params.get("size") || "—",
      qty: Number(params.get("qty")) || 1,
      dpi: Number(params.get("dpi")) || 720,
      finishingText: params.get("finishing") || "Без обробки",
      areaText: params.get("area") || "0.00 м²",
      total: Number(params.get("total")) || 0,
      currency: params.get("currency") || "грн"
    };
  }

  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "null");
  } catch (_) {
    return null;
  }
}

const draft = getOrderData();

if (draft) {
  document.getElementById("sumMaterial").textContent = draft.materialName || "—";
  document.getElementById("sumSize").textContent = draft.sizeText || "—";
  document.getElementById("sumQty").textContent = `${draft.qty || 1} шт`;
  document.getElementById("sumDpi").textContent = `${draft.dpi || 720} dpi`;
  document.getElementById("sumFinishing").textContent = draft.finishingText || "Без обробки";
  document.getElementById("sumArea").textContent = draft.areaText || "0.00 м²";
  document.getElementById("sumTotal").textContent =
    `${Number(draft.total || 0).toLocaleString("uk-UA")} ${draft.currency || "грн"}`;
} else {
  document.getElementById("sumTotal").textContent = "Оберіть у калькуляторі";
}

const orderForm = document.getElementById("orderForm");
const orderStatus = document.getElementById("orderStatus");

orderForm?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const submitBtn = orderForm.querySelector('button[type="submit"]');
  const data = Object.fromEntries(new FormData(orderForm).entries());
  const orderCode = `KRN-${Date.now().toString().slice(-6)}`;

  const payload = {
    orderCode,
    clientName: data.clientName?.trim() || "",
    clientPhone: data.clientPhone?.trim() || "",
    clientEmail: data.clientEmail?.trim() || "",
    layoutLink: data.layoutLink?.trim() || "",
    orderComment: data.orderComment?.trim() || "",
    materialName: draft?.materialName || "—",
    sizeText: draft?.sizeText || "—",
    qty: draft?.qty || 1,
    dpi: draft?.dpi || 720,
    finishingText: draft?.finishingText || "Без обробки",
    areaText: draft?.areaText || "0.00 м²",
    total: draft?.total ?? 0,
    currency: draft?.currency || "грн"
  };

  orderStatus.hidden = false;
  orderStatus.textContent = "Надсилаємо заявку в таблицю...";
  if (submitBtn) submitBtn.disabled = true;

  try {
    await fetch(SHEETS_WEBHOOK_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });

    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch (_) {}

    orderForm.reset();
    orderStatus.textContent =
      `Заявку №${orderCode} передано в таблицю КАРІН. Менеджер зв'яжеться за номером ${payload.clientPhone}.`;
  } catch (_) {
    orderStatus.textContent =
      `Не вдалося надіслати заявку автоматично. Перевірте з'єднання або зателефонуйте менеджеру (номер заявки: ${orderCode}).`;
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
});