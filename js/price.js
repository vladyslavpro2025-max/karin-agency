window.PRICE_CONFIG = {
  currency: "грн",
  minAreaM2: 0,
  finishing: {
    eyeletsPrice: 5,       // грн за 1 люверс
    eyeletsStepM: 0.3,     // інтервал 30 см
    hemPerMeter: 35,       // проклейка / підгин країв (грн/м.п.)
    laminationPerM2: 120,  // ламінація (грн/м²)
    stretcherPerMeter: 180 // натяжка на підрамник (грн/м.п.)
  },
  modes: [
    {
      id: "360",
      label: "360 DPI",
      shortDesc: "Економ-друк для великих відстаней (білборди, фасади)",
      materials: [
        { id: "banner-cast", name: "Банер литий 450 г/м²", pricePerM2: 196, category: "banner", description: "Міцна лита вінілова тканина для зовнішньої реклами." },
        { id: "banner-laminated", name: "Банер ламінований 440 г/м²", pricePerM2: 177, category: "banner", description: "Оптимальний для коротких акцій та тимчасових носіїв." },
        { id: "banner-mesh", name: "Банерна сітка", pricePerM2: 242, category: "banner", description: "Перфороване полотно для фасадів і зон із вітровим навантаженням." },
        { id: "owv", name: "One Way Vision", pricePerM2: 280, category: "banner", description: "Перфорована плівка для вітрин та транспорту." },
        { id: "blueback", name: "Блюбек", pricePerM2: 44, category: "paper", description: "Папір із синьою зворотною стороною для білбордів." }
      ]
    },
    {
      id: "1440",
      label: "1440 DPI",
      shortDesc: "Інтер'єрна фотоякість та чіткі деталі",
      materials: [
        { id: "banner-cast", name: "Банер литий 450 г/м²", pricePerM2: 214, category: "banner", description: "Деталізований друк на литому банері 450 г/м²." },
        { id: "banner-laminated", name: "Банер ламінований 440 г/м²", pricePerM2: 205, category: "banner", description: "Чітка передача кольорів для акційних полотен." },
        { id: "banner-mesh", name: "Банерна сітка", pricePerM2: 228, category: "banner", description: "Банерна сітка у високій роздільній здатності." },
        { id: "owv", name: "One Way Vision", pricePerM2: 280, category: "banner", description: "Перфоплівка для вітрин з високою деталізацією." },
        { id: "city-paper", name: 'Папір "СІТІ"', pricePerM2: 190, category: "paper", description: "Постерний папір для сітілайтів (змініть ціну за потреби)." },
        { id: "sticker", name: "Самоклейка", pricePerM2: 214, category: "sticker", description: "Клейова плівка для наліпок, вітрин та оформлення поверхонь." }
      ]
    },
    {
      id: "uv",
      label: "УФ-друк (UV)",
      shortDesc: "Максимальна стійкість до вигорання та подряпин",
      materials: [
        { id: "banner-cast", name: "Банер литий 450 г/м²", pricePerM2: 320, category: "banner", description: "УФ-друк на литому банері з підвищеною стійкістю." },
        { id: "banner-laminated", name: "Банер ламінований 440 г/м²", pricePerM2: 320, category: "banner", description: "УФ-друк на ламінованому банері." },
        { id: "banner-mesh", name: "Банерна сітка", pricePerM2: 320, category: "banner", description: "УФ-друк на банерній сітці." },
        { id: "owv", name: "One Way Vision", pricePerM2: 320, category: "banner", description: "УФ-друк на перфорованій плівці." },
        { id: "sticker", name: "Самоклейка", pricePerM2: 320, category: "sticker", description: "УФ-друк на самоклейці з високою контрастністю." }
      ]
    }
  ]
};
