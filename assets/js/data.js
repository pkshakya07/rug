function svgCard(title, bg) {
  const s = `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='140'><rect width='100%' height='100%' fill='${bg}'/><text x='50%' y='53%' dominant-baseline='middle' text-anchor='middle' fill='#fff' font-family='sans-serif' font-size='18' font-weight='bold'>${title}</text></svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(s);
}

const BASE_MISSIONS = [
  {
    id: "herring-tomato",
    title: "Herring in Tomato Sauce (Rügen Fisch Classic)",
    customer: "Rügen Fisch GmbH / EDEKA Retail Launch",
    brief: "Develop our flagship 200 g Hansa-club herring fillets in rich tomato sauce. Achieve a 60% fish / 40% sauce ratio, sterilized on Line K3 for 4-year ambient shelf life, packed in 20-can retail trays.",
    stages: {
      can: {
        maxPoints: 90,
        correct: "200g",
        options: [
          { id: "100g", label: "100 g Club Can", desc: "Small snack portion", img: svgCard("100 g CAN", "#2c3e50") },
          { id: "170g", label: "170 g Oval Can", desc: "Medium fillet format", img: svgCard("170 g CAN", "#34495e") },
          { id: "200g", label: "200 g Hansa Can", desc: "Standard German retail format", img: svgCard("200 g HANSA", "#0077b6") }
        ]
      },
      fish: {
        maxPoints: 90,
        correct: "herring",
        options: [
          { id: "herring", label: "Atlantic Herring", desc: "MSC-certified Baltic/North Sea fillets", img: svgCard("HERRING", "#0096c7") },
          { id: "tuna", label: "Skipjack Tuna", desc: "Chunk light tuna", img: svgCard("TUNA", "#457b9d") },
          { id: "mackerel", label: "Atlantic Mackerel", desc: "Firm oil-rich fillets", img: svgCard("MACKEREL", "#1d3557") },
          { id: "salmon", label: "Atlantic Salmon", desc: "Pink salmon fillets", img: svgCard("SALMON", "#e07a5f") }
        ]
      },
      medium: {
        maxPoints: 90,
        correct: "sauce",
        options: [
          { id: "oil", label: "Rapeseed / Sunflower Oil", desc: "Ambient oil infusion", img: svgCard("OIL MEDIUM", "#d4a373") },
          { id: "brine", label: "Salted Water Brine", desc: "Natural aqueous solution", img: svgCard("BRINE", "#48cae4") },
          { id: "sauce", label: "Spiced Tomato Cream Sauce", desc: "Emulsified tomato-vinegar sauce", img: svgCard("TOMATO SAUCE", "#d62828") }
        ]
      },
      recipe: {
        maxPoints: 180,
        ingredients: [
          { id: "tomato", label: "Tomato Paste (%)", min: 26, max: 34, target: 30, default: 25 },
          { id: "vinegar", label: "Brandy Vinegar (%)", min: 4, max: 8, target: 6, default: 10 },
          { id: "sugar", label: "Sugar (%)", min: 6, max: 10, target: 8, default: 10 },
          { id: "salt", label: "Salt (%)", min: 1.5, max: 3.0, target: 2.0, default: 3 },
          { id: "spices", label: "Spices & Thickener (%)", min: 2, max: 5, target: 4.0, default: 2 },
          { id: "water", label: "Potable Water (%)", min: 45, max: 55, target: 50.0, default: 50 }
        ]
      },
      ratio: { maxPoints: 120, fishTarget: 60, fishMin: 58, fishMax: 62 },
      line: {
        maxPoints: 110,
        correct: "K3",
        options: [
          { id: "K1-K2", label: "Lines K1–K2 (Smoking)", desc: "Hot/cold beechwood smoking kilns", img: svgCard("LINE K1-K2", "#6c757d") },
          { id: "K3", label: "Line K3 (Fish Pieces in Sauce)", desc: "Automated herring filleting & sauce dosing", img: svgCard("LINE K3", "#2a9d8f") },
          { id: "K4-K7", label: "Lines K4–K7 (Blanching)", desc: "Steam blanching & oil filling", img: svgCard("LINE K4-K7", "#4a4e69") },
          { id: "K8", label: "Line K8 (Tuna Salad)", desc: "Cold vegetable & mayo mixing", img: svgCard("LINE K8", "#5c677d") },
          { id: "K9", label: "Line K9 (Frying)", desc: "Continuous batter & frying line", img: svgCard("LINE K9", "#b56576") }
        ]
      },
      thermal: {
        maxPoints: 100,
        correct: "sterilization-121",
        options: [
          { id: "pasteurization-85", label: "Pasteurization (85°C)", desc: "Requires refrigerated cold-chain (2–7°C)", img: svgCard("85°C PASTEUR", "#4ea8de") },
          { id: "sterilization-121", label: "Autoclave Sterilization (121°C)", desc: "Commercial ambient shelf-stability (4 years)", img: svgCard("121°C AUTOCLAVE", "#e63946") },
          { id: "hot-fill-72", label: "Hot-Fill Only (72°C)", desc: "High-acid preserves only", img: svgCard("72°C HOT FILL", "#f4a261") }
        ]
      },
      artwork: {
        maxPoints: 80,
        correct: "rf-tomato-de",
        options: [
          { id: "rf-tomato-de", label: "Rügen Fisch Front + DE LMIV Allergen Back", desc: "Includes MSC logo, net weight 200g & drained fish 120g", img: svgCard("RF CLASSIC LABEL", "#1d3557") },
          { id: "hawesta-oil", label: "Hawesta Oil Label (No Allergen Bold)", desc: "Wrong brand & missing mandatory allergen bolding", img: svgCard("WRONG BRAND", "#6c757d") },
          { id: "export-no-de", label: "English-Only Export Label", desc: "Non-compliant for German retail (LMIV violation)", img: svgCard("NO DE TEXT", "#9e2a2b") }
        ]
      },
      packaging: {
        maxPoints: 70,
        correct: "tray-20",
        options: [
          { id: "tray-20", label: "20-Can Shrink-Wrapped Retail Tray", desc: "Standard shelf-ready tray for 200 g cans", img: svgCard("20-CAN TRAY", "#2b9348") },
          { id: "tray-39", label: "39-Can Tall Bulk Tray", desc: "Designed for 100 g club cans only", img: svgCard("39-CAN TRAY", "#555b6e") },
          { id: "loose-carton", label: "48-Can Unwrapped Bulk Carton", desc: "Foodservice bulk box without retail EAN", img: svgCard("48 BULK BOX", "#7f4f24") }
        ]
      },
      dispatch: {
        maxPoints: 70,
        correct: "approve",
        options: [
          { id: "approve", label: "APPROVE FOR PRODUCTION LAUNCH", desc: "All microbiological, weight & LMIV specs verified", img: svgCard("APPROVE LAUNCH", "#2ec4b6") },
          { id: "reject", label: "REJECT & HOLD BATCH", desc: "Cancel launch despite meeting all customer specs", img: svgCard("REJECT BATCH", "#e71d36") }
        ]
      }
    }
  },
  {
    id: "herring-oil",
    title: "Herring in Oil (Hawesta Premium)",
    customer: "Hawesta / Aldi Nord",
    brief: "Launch 170 g herring fillets in cold-pressed rapeseed oil. Steam-blanched on Lines K4–K7, 70% fish / 30% oil ratio, sterilized at 121°C.",
    cloneFrom: "herring-tomato",
    overrides: { can: "170g", fish: "herring", medium: "oil", fishTarget: 70, line: "K4-K7" }
  },
  {
    id: "tuna-salad",
    title: "Tuna Salad Mexicana",
    customer: "Rügen Fisch / Lidl",
    brief: "Ready-to-eat 200 g Tuna Salad prepared on Line K8 with 55% tuna/veg mix and 45% dressing.",
    cloneFrom: "herring-tomato",
    overrides: { can: "200g", fish: "tuna", medium: "sauce", fishTarget: 55, line: "K8" }
  },
  {
    id: "smoked-fish",
    title: "Smoked Baltic Herring Fillets",
    customer: "Rügen Fisch / Norma",
    brief: "100 g smoked herring fillets processed on Lines K1–K2 in lightly salted oil, 39-can retail trays.",
    cloneFrom: "herring-tomato",
    overrides: { can: "100g", fish: "herring", medium: "oil", fishTarget: 75, line: "K1-K2", packaging: "tray-39" }
  },
  {
    id: "mackerel-sauce",
    title: "Mackerel Fillets in Mustard-Tomato Sauce",
    customer: "Hawesta / EDEKA",
    brief: "200 g Atlantic mackerel fillets in spiced sauce on Line K3, 60% fish ratio, 20-can trays.",
    cloneFrom: "herring-tomato",
    overrides: { can: "200g", fish: "mackerel", medium: "sauce", fishTarget: 60, line: "K3", packaging: "tray-20" }
  }
];

function loadAllMissions() {
  const saved = localStorage.getItem("rf_missions_v3");
  const raw = saved ? JSON.parse(saved) : JSON.parse(JSON.stringify(BASE_MISSIONS));
  const base = raw.find(m => m.id === "herring-tomato");
  return raw.map(m => {
    if (!m.cloneFrom) return m;
    const copy = JSON.parse(JSON.stringify(base));
    copy.id = m.id; copy.title = m.title; copy.customer = m.customer; copy.brief = m.brief;
    if (m.overrides) {
      if (m.overrides.can) copy.stages.can.correct = m.overrides.can;
      if (m.overrides.fish) copy.stages.fish.correct = m.overrides.fish;
      if (m.overrides.medium) copy.stages.medium.correct = m.overrides.medium;
      if (m.overrides.line) copy.stages.line.correct = m.overrides.line;
      if (m.overrides.packaging) copy.stages.packaging.correct = m.overrides.packaging;
      if (m.overrides.fishTarget) {
        copy.stages.ratio.fishTarget = m.overrides.fishTarget;
        copy.stages.ratio.fishMin = m.overrides.fishTarget - 2;
        copy.stages.ratio.fishMax = m.overrides.fishTarget + 2;
      }
    }
    return copy;
  });
}
