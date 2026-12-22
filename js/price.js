window.PRICE_CONFIG = {
  currency: "грн",
  minAreaM2: 0.5, // мінімальна розрахункова площа для дрібних замовлень
  materials: [
    {
  id: "banner-440",
  name: "Банер литий 440 г/м²",
  pricePerM2: 240,
  image: "assets/materials/banner-litiy.jpg",
  description: "Для вуличних розтяжок, фасадів і конструкцій з люверсами.",
  warranty: "Гарантія на зовнішній ПВХ-друк — 1 рік за коректного монтажу"
},
    { id: "banner-510", name: "Банер блокоут 510 г/м²", pricePerM2: 340, category: "banner" },
    { id: "mesh", name: "Банерна сітка", pricePerM2: 290, category: "banner" },
    { id: "poster-150", name: "Постерний папір Blueback 150 г/м²", pricePerM2: 190, category: "poster" },
    { id: "pvc-gloss", name: "Плівка ПВХ глянцева (оракал)", pricePerM2: 310, category: "film" },
    { id: "backlight", name: "Бекліт (для лайтбоксів)", pricePerM2: 460, category: "light" }
  ],
  dpiMultiplier: {
    360: 1.0,
    720: 1.15,
    1440: 1.35
  },
  finishing: {
    eyeletsPerMeter: 35,     // люверси / проклейка по периметру (за м.п.)
    hemPerMeter: 25,         // підсилення краю (за м.п.)
    laminationPerM2: 160     // ламінація (за м²)
  }
};