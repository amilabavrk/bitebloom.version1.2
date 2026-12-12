// =====================================================
// Tomorrow's plate – ingredient prices
// One entry per ingredient. Prices are per PACKAGE, like on the shelf.
//   packageSize  – how much is in one package (in "unit")
//   packagePrice – price of one package in €
//   estimated    – true = rough estimate, please check in the store
//                  and then set it to false + update checkedOn
// The ids (e.g. "red-lentils") must match the ids in recipes.js.
// =====================================================

const ingredientPrices = {
  // ---------- Pasta, rice, grains, bread ----------
  "wholegrain-pasta": { name: "Whole-grain pasta", packageSize: 500, unit: "g", packagePrice: 0.85, store: "ALDI SÜD", checkedOn: "2026-12-04", estimated: false },
  "rice":             { name: "Basmati rice", packageSize: 1000, unit: "g", packagePrice: 1.69, store: "ALDI SÜD", checkedOn: "2026-12-06", estimated: false },
  "rolled-oats":      { name: "Rolled oats", packageSize: 500, unit: "g", packagePrice: 0.79, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "wholegrain-wraps": { name: "Whole-grain wraps", packageSize: 6, unit: "pcs", packagePrice: 1.49, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "wholegrain-bread": { name: "Whole-grain bread", packageSize: 500, unit: "g", packagePrice: 1.29, store: "ALDI SÜD", checkedOn: null, estimated: true },

  // ---------- Pulses (lentils, beans, chickpeas) ----------
  "red-lentils":  { name: "Red lentils", packageSize: 500, unit: "g", packagePrice: 1.45, store: "ALDI SÜD", checkedOn: "2026-12-04", estimated: false },
  "chickpeas":    { name: "Chickpeas (can)", packageSize: 1, unit: "can", packagePrice: 0.69, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "kidney-beans": { name: "Kidney beans (can)", packageSize: 1, unit: "can", packagePrice: 0.59, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "sweetcorn":    { name: "Sweetcorn (can)", packageSize: 1, unit: "can", packagePrice: 0.79, store: "ALDI SÜD", checkedOn: null, estimated: true },

  // ---------- Vegetables & fruit ----------
  "passata":       { name: "Passata", packageSize: 500, unit: "g", packagePrice: 0.65, store: "ALDI SÜD", checkedOn: "2026-12-04", estimated: false },
  "carrots":       { name: "Carrots", packageSize: 1000, unit: "g", packagePrice: 0.99, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "onion":         { name: "Onions", packageSize: 1000, unit: "g", packagePrice: 0.99, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "garlic":        { name: "Garlic", packageSize: 20, unit: "cloves", packagePrice: 0.89, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "sweet-potato":  { name: "Sweet potatoes", packageSize: 1000, unit: "g", packagePrice: 2.49, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "potatoes":      { name: "Potatoes", packageSize: 2000, unit: "g", packagePrice: 2.49, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "broccoli":      { name: "Broccoli", packageSize: 500, unit: "g", packagePrice: 1.49, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "bell-pepper":   { name: "Bell peppers", packageSize: 3, unit: "pcs", packagePrice: 1.79, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "spring-onions": { name: "Spring onions", packageSize: 1, unit: "bunch", packagePrice: 0.69, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "frozen-spinach":{ name: "Frozen spinach", packageSize: 450, unit: "g", packagePrice: 1.29, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "frozen-peas":   { name: "Frozen peas", packageSize: 1000, unit: "g", packagePrice: 1.49, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "white-cabbage": { name: "White cabbage", packageSize: 1000, unit: "g", packagePrice: 0.99, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "cucumber":      { name: "Cucumber", packageSize: 1, unit: "pcs", packagePrice: 0.69, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "apple":         { name: "Apples", packageSize: 1000, unit: "g", packagePrice: 1.99, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "lemon":         { name: "Lemons", packageSize: 3, unit: "pcs", packagePrice: 1.29, store: "ALDI SÜD", checkedOn: null, estimated: true },

  // ---------- Dairy & eggs ----------
  "yogurt": { name: "Plain yogurt", packageSize: 500, unit: "g", packagePrice: 0.89, store: "ALDI SÜD", checkedOn: "2026-12-06", estimated: false },
  "milk":   { name: "Milk", packageSize: 1000, unit: "ml", packagePrice: 0.99, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "eggs":   { name: "Eggs", packageSize: 10, unit: "pcs", packagePrice: 2.49, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "feta":   { name: "Feta cheese", packageSize: 200, unit: "g", packagePrice: 1.29, store: "ALDI SÜD", checkedOn: null, estimated: true },

  // ---------- Meat ----------
  // For halal: buy halal-certified chicken / beef (e.g. at a Turkish or Arabic supermarket)
  "chicken-breast": { name: "Chicken breast", packageSize: 500, unit: "g", packagePrice: 4.99, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "beef-mince":     { name: "Beef mince", packageSize: 500, unit: "g", packagePrice: 4.99, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "pork-strips":    { name: "Pork strips (Geschnetzeltes)", packageSize: 500, unit: "g", packagePrice: 4.49, store: "ALDI SÜD", checkedOn: null, estimated: true },

  // ---------- Fish ----------
  "salmon": { name: "Frozen salmon fillets (MSC)", packageSize: 250, unit: "g", packagePrice: 3.99, store: "ALDI SÜD", checkedOn: null, estimated: true },

  // ---------- Nuts, seeds, oils, sauces ----------
  "walnuts":       { name: "Walnuts", packageSize: 200, unit: "g", packagePrice: 2.49, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "flaxseed":      { name: "Ground flaxseed", packageSize: 250, unit: "g", packagePrice: 1.29, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "sesame":        { name: "Sesame seeds", packageSize: 100, unit: "g", packagePrice: 0.99, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "olive-oil":     { name: "Olive oil", packageSize: 750, unit: "ml", packagePrice: 6.49, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "soy-sauce":     { name: "Soy sauce", packageSize: 250, unit: "ml", packagePrice: 1.29, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "coconut-milk":  { name: "Coconut milk", packageSize: 400, unit: "ml", packagePrice: 1.19, store: "ALDI SÜD", checkedOn: null, estimated: true }
};
