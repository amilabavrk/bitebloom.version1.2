// =====================================================
// Tomorrow's Plate – calories & protein
// Every recipe we checked shows how many calories (kcal)
// and how much protein one serving has.
//
// How it works:
// 1. nutritionValues: kcal and protein for each ingredient,
//    in the SAME unit as in recipes.js:
//      "g" / "ml" → values per 100 g / 100 ml
//      "pcs", "can", "cloves", "bunch" → values per piece
// 2. calculateNutrition(recipe) adds up all ingredients and
//    divides by the servings.
//
// Values are average values from standard nutrition tables
// (e.g. raw lentils, dry pasta, drained cans). They are
// estimates – real products differ a little.
// New ingredient? Just add one line here.
// =====================================================

const nutritionValues = {
  // ---------- per 100 g ----------
  "apple":               { kcal: 52,  protein: 0.3 },
  "beef-mince":          { kcal: 220, protein: 20 },
  "broccoli":            { kcal: 34,  protein: 2.8 },
  "carrots":             { kcal: 41,  protein: 0.9 },
  "chicken-breast":      { kcal: 110, protein: 23 },
  "feta":                { kcal: 265, protein: 14 },
  "flaxseed":            { kcal: 534, protein: 18 },
  "frozen-peas":         { kcal: 81,  protein: 5.4 },
  "frozen-spinach":      { kcal: 23,  protein: 2.9 },
  "green-lentils":       { kcal: 350, protein: 24 },   // dry
  "onion":               { kcal: 40,  protein: 1.1 },
  "passata":             { kcal: 32,  protein: 1.5 },
  "pork-strips":         { kcal: 140, protein: 21 },
  "potatoes":            { kcal: 77,  protein: 2 },
  "quark":               { kcal: 67,  protein: 12 },   // low-fat quark
  "red-lentils":         { kcal: 350, protein: 25 },   // dry
  "rice":                { kcal: 350, protein: 7 },    // dry
  "rolled-oats":         { kcal: 370, protein: 13 },
  "salmon":              { kcal: 208, protein: 20 },
  "sesame":              { kcal: 573, protein: 18 },
  "sweet-potato":        { kcal: 86,  protein: 1.6 },
  "walnuts":             { kcal: 654, protein: 15 },
  "white-cabbage":       { kcal: 25,  protein: 1.3 },
  "wholegrain-bread":    { kcal: 220, protein: 8 },
  "wholegrain-pasta":    { kcal: 350, protein: 13 },   // dry
  "yogurt":              { kcal: 64,  protein: 3.8 },
  "zucchini":            { kcal: 17,  protein: 1.2 },

  // Leftovers from yesterday (cooked, per 100 g)
  "chili":               { kcal: 130, protein: 9 },
  "cooked-chicken":      { kcal: 165, protein: 31 },
  "cooked-lentils":      { kcal: 116, protein: 9 },
  "cooked-potatoes":     { kcal: 77,  protein: 2 },
  "cooked-rice":         { kcal: 130, protein: 2.7 },
  "roasted-veggies":     { kcal: 80,  protein: 1.8 },
  "tomato-lentil-sauce": { kcal: 90,  protein: 5 },

  // ---------- per 100 ml ----------
  "coconut-milk":        { kcal: 180, protein: 1.8 },
  "milk":                { kcal: 64,  protein: 3.4 },
  "olive-oil":           { kcal: 810, protein: 0 },
  "soy-sauce":           { kcal: 60,  protein: 8 },

  // ---------- per piece ----------
  "bell-pepper":         { kcal: 31,  protein: 1.6 },  // ~160 g
  "cucumber":            { kcal: 60,  protein: 2.4 },  // ~400 g
  "eggs":                { kcal: 85,  protein: 7.5 },  // ~60 g
  "lemon":               { kcal: 17,  protein: 0.6 },  // juice
  "wholegrain-wraps":    { kcal: 180, protein: 5.5 },  // ~60 g
  "garlic":              { kcal: 4,   protein: 0.2 },  // 1 clove
  "spring-onions":       { kcal: 32,  protein: 1.8 },  // 1 bunch ~100 g
  "chickpeas":           { kcal: 290, protein: 17 },   // 1 can, drained ~240 g
  "kidney-beans":        { kcal: 305, protein: 21 },   // 1 can, drained ~240 g
  "sweetcorn":           { kcal: 228, protein: 8.3 }   // 1 can, drained ~285 g
};

// Units where the value is per 100 (g / ml) – all others are per piece
const PER_100_UNITS = ["g", "ml"];

// Some dishes are cooked as a big pot and a part is kept for tomorrow.
// share = how much of it you eat today. "except" = eaten completely today.
// (Ingredients with "(half is for tomorrow)" in their name count as 50 %.)
const eatenTodayShare = {
  "tomato-lentil-pasta":  { share: 0.8,  except: ["wholegrain-pasta"] },  // ~300 g sauce kept
  "chili-con-carne-rice": { share: 0.78, except: ["rice"] }               // ~400 g chili kept
};

// How much of one ingredient is eaten today (1 = all of it)
function eatenPart(recipe, ingredient) {
  if (/half is for tomorrow/i.test(ingredient.name || "")) {
    return 0.5;
  }
  const rule = eatenTodayShare[recipe.id];
  if (rule && rule.except.indexOf(ingredient.id) === -1) {
    return rule.share;
  }
  return 1;
}

// Calories and protein for ONE serving.
// Returns null for online recipes (their amounts are free text like "1 cup").
// Returns { kcal, protein, complete, missing }
function calculateNutrition(recipe) {
  if (!recipe || recipe.online || !recipe.ingredients) {
    return null;
  }

  let kcal = 0;
  let protein = 0;
  const missing = [];

  recipe.ingredients.forEach(function(ingredient) {
    const values = nutritionValues[ingredient.id];
    if (!values) {
      missing.push(ingredient.name);
      return;
    }
    let amount = ingredient.quantity * eatenPart(recipe, ingredient);
    if (PER_100_UNITS.indexOf(ingredient.unit) !== -1) {
      amount = amount / 100;
    }
    kcal += values.kcal * amount;
    protein += values.protein * amount;
  });

  const servings = recipe.servings || 1;
  return {
    kcal: Math.round(kcal / servings / 10) * 10,   // rounded to 10 kcal
    protein: Math.round(protein / servings),        // whole grams
    complete: missing.length === 0,
    missing: missing
  };
}

// Short text for cards (works for own AND approved online recipes), e.g. "🔥 520 kcal · 💪 24 g protein"
function nutritionText(recipe) {
  const n = getNutrition(recipe);
  if (!n) {
    return "";
  }
  if (n.estimate) {
    return "🔥 ~" + n.kcal + " kcal · 💪 ~" + n.protein + " g protein / serving (estimated)";
  }
  return "🔥 " + (n.complete ? "" : "~") + n.kcal + " kcal · 💪 " + n.protein + " g protein";
}


// =====================================================
// Part 2: Rough estimate for approved ONLINE recipes
// TheMealDB writes amounts as free text ("1 cup", "2 cloves",
// "400g") and gives no number of servings. So we:
//   1. guess what kind of food each ingredient is (foodTable),
//   2. turn the amount text into grams (measureToGrams),
//   3. guess the servings from the total weight (~450 g per plate).
// The result is only a rough estimate and is shown as one.
// =====================================================

// Checked from top to bottom – the first match wins,
// so more specific words come first.
// kcal / protein per 100 g, piece = weight of one piece in g,
// dry = sold dry, gets heavier when cooked
const foodTable = [
  { match: /^(cold |hot |warm |boiling |ice )?water$/, kcal: 0, protein: 0 },
  { match: /stock|broth|bouillon/, kcal: 10, protein: 1, piece: 10 },
  { match: /vinegar/, kcal: 20, protein: 0 },
  { match: /soy sauce|soya sauce|tamari/, kcal: 60, protein: 8 },
  { match: /fish sauce|worcestershire|hot sauce|tabasco|sriracha/, kcal: 60, protein: 3 },
  { match: /coconut milk/, kcal: 180, protein: 1.8 },
  { match: /coconut cream/, kcal: 330, protein: 3 },
  { match: /peanut butter/, kcal: 590, protein: 25 },
  { match: /tahini/, kcal: 595, protein: 17 },
  { match: /oil\b/, kcal: 884, protein: 0 },
  { match: /butter|ghee|lard|margarine/, kcal: 720, protein: 0.8 },
  { match: /mayonnaise|mayo\b/, kcal: 680, protein: 1 },
  { match: /pesto/, kcal: 450, protein: 5 },
  { match: /honey|syrup|molasses/, kcal: 300, protein: 0.3 },
  { match: /sugar/, kcal: 400, protein: 0 },
  { match: /chocolate|cocoa|cacao/, kcal: 450, protein: 10 },
  { match: /cornstarch|cornflour|corn starch/, kcal: 381, protein: 0.3 },
  { match: /baking powder|baking soda|bicarbonate|yeast/, kcal: 50, protein: 0 },
  { match: /breadcrumb|panko/, kcal: 395, protein: 13 },
  { match: /tortilla|wrap|pitta|pita|naan|flatbread/, kcal: 300, protein: 8.5, piece: 50 },
  { match: /flour/, kcal: 364, protein: 10 },
  { match: /pastry/, kcal: 450, protein: 6 },
  { match: /rice noodle|noodle|pasta|penne|spaghetti|linguine|fusilli|macaroni|tagliatelle|rigatoni|farfalle|lasagn|orzo/, kcal: 355, protein: 12, dry: true },
  { match: /rice/, kcal: 355, protein: 7, dry: true },
  { match: /couscous|bulgur|quinoa|barley|polenta/, kcal: 360, protein: 12, dry: true },
  { match: /oat/, kcal: 370, protein: 13, dry: true },
  { match: /bread|baguette|\bbuns?\b|roll|toast/, kcal: 260, protein: 9, piece: 35 },
  { match: /sweet potato/, kcal: 86, protein: 1.6, piece: 200 },
  { match: /potato/, kcal: 77, protein: 2, piece: 170 },
  { match: /green beans|runner beans|french beans/, kcal: 31, protein: 1.8 },
  { match: /tofu|tempeh/, kcal: 130, protein: 13 },
  { match: /lentil|\bdal\b|toor|chana/, kcal: 330, protein: 24, dry: true },
  { match: /chickpea|garbanzo|beans?\b|kidney|cannellini|borlotti|edamame/, kcal: 120, protein: 7.5 },
  { match: /chicken breast/, kcal: 120, protein: 23, piece: 170 },
  { match: /chicken thigh/, kcal: 180, protein: 18, piece: 110 },
  { match: /chicken leg|drumstick/, kcal: 190, protein: 18, piece: 150 },
  { match: /chicken|turkey/, kcal: 160, protein: 21, piece: 170 },
  { match: /bacon|pancetta/, kcal: 450, protein: 13, piece: 25 },
  { match: /chorizo|salami|pepperoni/, kcal: 455, protein: 24 },
  { match: /black pudding|sausage/, kcal: 300, protein: 12, piece: 60 },
  { match: /\bham\b|prosciutto/, kcal: 145, protein: 20, piece: 30 },
  { match: /mince|minced|ground beef|ground lamb|ground pork/, kcal: 250, protein: 18 },
  { match: /lamb|mutton/, kcal: 280, protein: 17, piece: 150 },
  { match: /pork/, kcal: 240, protein: 18, piece: 150 },
  { match: /beef|steak|veal/, kcal: 200, protein: 21, piece: 225 },
  { match: /salmon|trout/, kcal: 208, protein: 20, piece: 140 },
  { match: /mackerel|sardine|herring|anchov/, kcal: 205, protein: 19, piece: 100 },
  { match: /tuna/, kcal: 130, protein: 26, piece: 140 },
  { match: /prawn|shrimp|crab|lobster|mussel|squid|scallop/, kcal: 90, protein: 19, piece: 15 },
  { match: /fish|cod|haddock|hake|pollock|tilapia|sea bass|basa/, kcal: 85, protein: 18, piece: 140 },
  { match: /aubergine|eggplant/, kcal: 25, protein: 1, piece: 250 },
  { match: /egg yolk/, kcal: 320, protein: 16, piece: 17 },
  { match: /egg white/, kcal: 50, protein: 11, piece: 33 },
  { match: /flax egg/, kcal: 60, protein: 2, piece: 20 },
  { match: /\beggs?\b/, kcal: 143, protein: 12.6, piece: 55 },
  { match: /almond milk|oat milk|soy milk|soya milk/, kcal: 30, protein: 1 },
  { match: /milk/, kcal: 64, protein: 3.4 },
  { match: /sour cream|creme fraiche|crème fraîche/, kcal: 200, protein: 2.5 },
  { match: /cream cheese|mascarpone/, kcal: 340, protein: 6 },
  { match: /cream/, kcal: 340, protein: 2 },
  { match: /greek yo/, kcal: 97, protein: 9 },
  { match: /yogh?urt/, kcal: 64, protein: 4 },
  { match: /cottage cheese|quark|ricotta/, kcal: 100, protein: 11 },
  { match: /feta|halloumi/, kcal: 280, protein: 16 },
  { match: /mozzarella/, kcal: 280, protein: 22 },
  { match: /parmesan|parmigiano|pecorino|gruy|cheddar|cheese/, kcal: 400, protein: 27 },
  { match: /nut|almond|cashew|pistachio|pecan/, kcal: 600, protein: 20 },
  { match: /seed/, kcal: 560, protein: 20 },
  { match: /avocado/, kcal: 160, protein: 2, piece: 150 },
  { match: /sweetcorn|corn\b/, kcal: 86, protein: 3.2 },
  { match: /peas\b/, kcal: 81, protein: 5.4 },
  { match: /spinach|kale|chard/, kcal: 23, protein: 2.9 },
  { match: /mushroom/, kcal: 22, protein: 3.1, piece: 18 },
  { match: /tomato (puree|paste)|tomato purée/, kcal: 82, protein: 4.3 },
  { match: /ketchup|salsa|tomato sauce|passata|tomato/, kcal: 25, protein: 1, piece: 120 },
  { match: /bell pepper|red pepper|green pepper|yellow pepper|capsicum/, kcal: 30, protein: 1, piece: 160 },
  { match: /spring onion|scallion|green onion/, kcal: 32, protein: 1.8, piece: 15 },
  { match: /shallot/, kcal: 72, protein: 2.5, piece: 30 },
  { match: /onion/, kcal: 40, protein: 1.1, piece: 150 },
  { match: /garlic/, kcal: 149, protein: 6.4, piece: 5 },
  { match: /ginger/, kcal: 80, protein: 1.8, piece: 15 },
  { match: /carrot/, kcal: 41, protein: 0.9, piece: 80 },
  { match: /courgette|zucchini/, kcal: 17, protein: 1.2, piece: 200 },
  { match: /cucumber/, kcal: 15, protein: 0.6, piece: 300 },
  { match: /leek/, kcal: 61, protein: 1.5, piece: 200 },
  { match: /lettuce|cabbage|cauliflower|broccoli|celery|asparagus|squash|pumpkin|artichoke|okra|fennel|beetroot|radish|rocket|vegetable/, kcal: 30, protein: 2, piece: 300 },
  { match: /lemon|lime/, kcal: 25, protein: 0.4, piece: 40 },
  { match: /banana/, kcal: 89, protein: 1.1, piece: 120 },
  { match: /raisin|sultana|apricot|date|prune|cranberr|dried/, kcal: 280, protein: 3 },
  { match: /apple|pear|orange|mango|pineapple|berr|peach|plum|grape|fruit/, kcal: 55, protein: 0.7, piece: 150 },
  { match: /wine|beer|cider|sherry|rum|brandy/, kcal: 70, protein: 0.3 },
  { match: /mustard/, kcal: 66, protein: 4 },
  { match: /curry paste|harissa|chutney/, kcal: 120, protein: 2 },
  { match: /salt|pepper|cumin|paprika|turmeric|coriander|cilantro|parsley|basil|oregano|thyme|rosemary|chil|cinnamon|spice|seasoning|cajun|curry|garam|bay|mint|dill|nutmeg|cardamom|clove|sage|vanilla|cayenne|herb|saffron|allspice|fenugreek|tarragon|chive|zest/, kcal: 250, protein: 10, piece: 1, spice: true }
];

const UNKNOWN_FOOD = { kcal: 60, protein: 2, piece: 100 };

function findFood(name) {
  const lower = name.toLowerCase();
  for (let i = 0; i < foodTable.length; i++) {
    if (foodTable[i].match.test(lower)) {
      return foodTable[i];
    }
  }
  return null;
}

// "1 1/2" -> 1.5, "3/4" -> 0.75, "2-3" -> 2.5, "½" -> 0.5
function readNumber(text) {
  const t = text.replace(/½/g, " 1/2").replace(/¼/g, " 1/4").replace(/¾/g, " 3/4");
  const range = t.match(/(\d+(?:\.\d+)?)\s*(?:-|to)\s*(\d+(?:\.\d+)?)(?!\s*\/)/);
  if (range) {
    return (parseFloat(range[1]) + parseFloat(range[2])) / 2;
  }
  const mixed = t.match(/(\d+)\s*[- ]\s*(\d+)\/(\d+)/);
  if (mixed) {
    return parseInt(mixed[1], 10) + parseInt(mixed[2], 10) / parseInt(mixed[3], 10);
  }
  const fraction = t.match(/(\d+)\/(\d+)/);
  if (fraction) {
    return parseInt(fraction[1], 10) / parseInt(fraction[2], 10);
  }
  const plain = t.match(/\d+(?:[.,]\d+)?/);
  if (plain) {
    return parseFloat(plain[0].replace(",", "."));
  }
  return null;
}

// Free text amount -> grams (roughly)
function measureToGrams(measure, food) {
  const m = (measure || "").toLowerCase().trim();
  const piece = food.piece || 100;

  // Amounts that hardly count
  if (!m || /pinch|dash|to taste|garnish|sprinkl|spinkl|grating|for brushing|for frying|to serve|zest/.test(m)) {
    return food.spice ? 0 : (m ? 2 : piece);
  }

  // "1 x 400g tin" or "400g" or "1.5L" – a weight is written directly
  const weight = m.match(/(\d+(?:[.,]\d+)?)\s*(kg|g|grams?|ml|l|litres?|liters?)\b/);
  if (weight) {
    let value = parseFloat(weight[1].replace(",", "."));
    if (/^(kg|l|litre|liter)/.test(weight[2])) {
      value = value * 1000;
    }
    const times = m.match(/^(\d+)\s*x\s*\d/);
    return value * (times ? parseInt(times[1], 10) : 1);
  }

  // "1 (12 oz.)" or "8 oz" – ounces and pounds written directly
  const imperial = m.match(/(\d+(?:\.\d+)?)\s*(oz|ounces?|lbs?|pounds?)\b/);
  if (imperial) {
    return parseFloat(imperial[1]) * (/^(oz|ounce)/.test(imperial[2]) ? 28 : 454);
  }

  let count = readNumber(m);
  if (count === null) {
    count = 1;
  }

  const units = [
    { match: /\b(lbs?|pounds?)\b/, grams: 454 },
    { match: /\b(oz|ounces?)\b/, grams: 28 },
    { match: /\bcups?\b/, grams: food.spice ? 30 : (food.kcal > 700 ? 220 : 180) },
    { match: /\b(tbsp|tbs|tblsp|tablespoons?)\b/, grams: food.spice ? 7 : 14 },
    { match: /\b(tsp|teaspoons?)\b/, grams: food.spice ? 2.5 : 5 },
    { match: /\b(tins?|cans?)\b/, grams: 400 },
    { match: /\b(jars?|tubs?)\b/, grams: 300 },
    { match: /\b(packets?|packs?|bags?)\b/, grams: 200 },
    { match: /\bcloves?\b/, grams: 5 },
    { match: /\bhandfuls?\b/, grams: 30 },
    { match: /\bbunch(es)?\b/, grams: 60 },
    { match: /\bslices?\b/, grams: 30 },
    { match: /\bstrips?\b/, grams: 25 },
    { match: /\bknobs?\b/, grams: 15 },
    { match: /\bsticks?\b/, grams: 40 },
    { match: /\bheads?\b/, grams: 500 },
    { match: /\bcubes?\b/, grams: 10 },
    { match: /\b(sprigs?|leaves|leaf)\b/, grams: 0.5 }
  ];
  for (let i = 0; i < units.length; i++) {
    if (units[i].match.test(m)) {
      return count * units[i].grams;
    }
  }

  // No unit: count pieces ("2", "1 large", "3 medium")
  let size = 1;
  if (/large|big/.test(m)) {
    size = 1.3;
  } else if (/small|little/.test(m)) {
    size = 0.7;
  }
  return count * piece * size;
}

// Rough calories & protein per serving for an approved online recipe
function estimateOnlineNutrition(recipe) {
  if (!recipe || !recipe.online || !recipe.ingredients) {
    return null;
  }
  let kcal = 0;
  let protein = 0;
  let grams = 0;

  recipe.ingredients.forEach(function(ingredient) {
    const food = findFood(ingredient.name) || UNKNOWN_FOOD;
    const amount = measureToGrams(ingredient.measure, food);
    kcal += food.kcal * amount / 100;
    protein += food.protein * amount / 100;
    if (food.kcal > 0) {
      // water does not make more plates – but dry rice, pasta and
      // lentils soak it up and get about 2.5 times heavier
      grams += food.dry ? amount * 2.5 : amount;
    }
  });

  // About 450 g of food per plate, between 2 and 8 servings
  const servings = Math.min(8, Math.max(2, Math.round(grams / 450)));
  return {
    kcal: Math.round(kcal / servings / 10) * 10,
    protein: Math.round(protein / servings),
    servings: servings,
    estimate: true
  };
}

// One function for all recipes:
// own recipes -> calculated, approved online recipes -> rough estimate
function getNutrition(recipe) {
  if (recipe && recipe.online) {
    if (recipe.plateCheck && recipe.plateCheck.approved) {
      return estimateOnlineNutrition(recipe);
    }
    return null;
  }
  return calculateNutrition(recipe);
}
