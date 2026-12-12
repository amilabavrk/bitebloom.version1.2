// =====================================================
// Tomorrow's Plate – online recipes from TheMealDB
// https://www.themealdb.com (free, no API key needed)
//
// Idea: TheMealDB has about 300 recipes. Tomorrow's Plate loads them
// all once, checks every recipe against the Tomorrow's Plate standard
// (cheap, quick, healthy, eco) and only shows the ones that pass.
//
// 1. Talk to TheMealDB and build the "approved" catalogue
// 2. Turn a TheMealDB "meal" into a Tomorrow's Plate recipe
//    (diet, halal and allergens are guessed from the ingredients!)
// 3. The Tomorrow's Plate standard: the rules every online recipe must pass
// 4. Remember online recipes in the browser (localStorage)
//
// Load this file AFTER calculator.js and BEFORE the page scripts.
// =====================================================

const MEALDB_URL = "https://www.themealdb.com/api/json/v1/1/";
const ONLINE_RECIPES_KEY = "tomorrows-plate-online-recipes";   // opened / planned ones
const CATALOG_KEY = "tomorrows-plate-online-catalog";          // all approved ones
const CATALOG_MAX_AGE_DAYS = 7;       // load fresh from TheMealDB once a week
const MAX_SAVED_ONLINE = 40;          // keep the browser storage small
const ONLINE_ID_PREFIX = "mealdb-";   // e.g. "mealdb-52772"
const ONLINE_PAGE_SIZE = 12;          // "Show more" loads 12 more


// ---------- 1. Talking to TheMealDB ----------

// Fetch one address and return the JSON answer.
// Gives up after 8 seconds, so the page never "hangs".
async function fetchMealDb(path) {
  const controller = new AbortController();
  const timer = setTimeout(function() { controller.abort(); }, 8000);

  try {
    const response = await fetch(MEALDB_URL + path, { signal: controller.signal });
    if (!response.ok) {
      throw new Error("TheMealDB answered with status " + response.status);
    }
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

// The catalogue: ALL TheMealDB recipes, each already checked against
// the Tomorrow's Plate standard (recipe.plateCheck.approved).
// Loaded once and kept for a week, so the page is fast and
// still works offline afterwards.
//
// Returns { recipes: [...all...], checked: 300, approved: 85 }
let catalogPromise = null;

function loadOnlineCatalog() {
  if (!catalogPromise) {
    catalogPromise = buildOnlineCatalog();
    // If it fails (no internet), allow trying again later
    catalogPromise.catch(function() { catalogPromise = null; });
  }
  return catalogPromise;
}

async function buildOnlineCatalog() {
  const cached = readCatalogFromBrowser();
  const maxAge = CATALOG_MAX_AGE_DAYS * 24 * 60 * 60 * 1000;
  if (cached && Date.now() - cached.savedAt < maxAge) {
    return cached;
  }

  // TheMealDB can list all recipes by first letter: a, b, c ... z.
  // 26 small requests = the whole database, with full details.
  const letters = "abcdefghijklmnopqrstuvwxyz".split("");
  const answers = await Promise.allSettled(letters.map(function(letter) {
    return fetchMealDb("search.php?f=" + letter);
  }));

  const worked = answers.filter(function(a) { return a.status === "fulfilled"; });
  if (worked.length === 0) {
    // Offline: use an old catalogue if we have one, otherwise give up
    if (cached) { return cached; }
    throw new Error("TheMealDB not reachable");
  }

  const allRecipes = [];
  worked.forEach(function(answer) {
    (answer.value.meals || []).forEach(function(meal) {
      allRecipes.push(convertMeal(meal));
    });
  });

  const approved = allRecipes.filter(function(recipe) {
    return recipe.plateCheck.approved;
  });

  const catalog = {
    savedAt: Date.now(),
    checked: allRecipes.length,
    approved: approved.length,
    recipes: allRecipes
  };

  try {
    localStorage.setItem(CATALOG_KEY, JSON.stringify(catalog));
  } catch (error) {
    // Storage full: the catalogue just isn't kept for next time
  }
  return catalog;
}

function readCatalogFromBrowser() {
  try {
    const cached = JSON.parse(localStorage.getItem(CATALOG_KEY) || "null");
    return cached && Array.isArray(cached.recipes) ? cached : null;
  } catch (error) {
    return null;
  }
}

// One recipe by its Tomorrow's Plate id, e.g. "mealdb-52772" (recipe page)
async function getOnlineRecipeById(recipeId) {
  const mealId = recipeId.replace(ONLINE_ID_PREFIX, "");
  const data = await fetchMealDb("lookup.php?i=" + encodeURIComponent(mealId));
  return data.meals ? convertMeal(data.meals[0]) : null;
}

// Search the approved catalogue: name, category, cuisine or ingredient
function searchCatalog(catalogRecipes, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return catalogRecipes.filter(function(recipe) {
    const text = (recipe.name + " " + recipe.category + " " + recipe.area + " " +
      recipe.ingredients.map(function(i) { return i.name; }).join(" ")).toLowerCase();
    return words.every(function(word) { return text.includes(word); });
  });
}

// A few random recipes from a list ("Surprise me")
function pickRandom(list, count) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

// Only the recipes that passed the Tomorrow's Plate check
function approvedOnly(list) {
  return list.filter(function(recipe) {
    return recipe.plateCheck && recipe.plateCheck.approved;
  });
}

function isOnlineRecipeId(recipeId) {
  return typeof recipeId === "string" && recipeId.startsWith(ONLINE_ID_PREFIX);
}


// ---------- 2. TheMealDB meal -> Tomorrow's Plate recipe ----------

// Word lists used to guess diet, halal status and allergens.
// \b means "whole word", so "ham" does not match "graham".
const wordLists = {
  pork: /\b(pork|bacon|ham|gammon|pancetta|prosciutto|chorizo|salami|lard|pepperoni|speck)\b/,
  gelatine: /\bgelatine?\b/,
  meat: /\b(chicken|beef|steak|mince|lamb|mutton|veal|goat|turkey|duck|sausages?|meatballs?|liver|kidneys?|oxtail|brisket|venison|rabbit|pork|bacon|ham|gammon|pancetta|prosciutto|chorizo|salami|lard|pepperoni|speck|gelatine?)\b/,
  fish: /\b(fish|salmon|tuna|cod|haddock|mackerel|sardines?|anchov(y|ies)|trout|herring|tilapia|sea bass|monkfish|pollock|kipper|worcestershire)\b/,
  crustaceans: /\b(prawns?|shrimps?|crab|lobster|crayfish|langoustines?)\b/,
  molluscs: /\b(mussels?|clams?|oysters?|squid|scallops?|octopus|calamari|oyster sauce)\b/,
  alcohol: /\b(wine|beer|ale|stout|rum|brandy|sherry|vodka|whisk(e)?y|cider|sake|mirin|liqueur|bourbon|cognac|kirsch|marsala|port|gin|tequila|prosecco|champagne|cointreau|amaretto)\b/,
  cheese: /\b(cheese|parmesan|mozzarella|cheddar|feta|gruyere|ricotta|mascarpone|halloumi|paneer|pecorino|brie|stilton|gouda|emmental)\b/,
  gluten: /\b(flour|bread|breadcrumbs|pasta|spaghetti|penne|lasagne|tagliatelle|linguine|macaroni|noodles|wheat|couscous|barley|rye|tortillas?|pastry|semolina|bulgur|pitta|pita|naan|baguette|ciabatta|biscuits?|digestive|soy sauce|beer)\b/,
  milk: /\b(milk|butter|cream|creme fraiche|cheese|yogh?urt|parmesan|mozzarella|cheddar|feta|ghee|ricotta|mascarpone|halloumi|paneer|gruyere|pecorino|custard|buttermilk)\b/,
  eggs: /\b(eggs?|egg yolks?|egg whites?|mayonnaise)\b/,
  peanuts: /\b(peanuts?|peanut butter)\b/,
  nuts: /\b(almonds?|walnuts?|cashews?|hazelnuts?|pecans?|pistachios?|pine nuts|macadamia|brazil nuts?)\b/,
  soy: /\b(soy|soya|tofu|edamame|miso|soy sauce)\b/,
  sesame: /\b(sesame|tahini)\b/,
  celery: /\b(celery|celeriac)\b/,
  mustard: /\b(mustard)\b/,
  lupin: /\b(lupin)\b/,
  sulphites: /\b(wine|dried apricots|sulphites?)\b/
};

const categoryEmojis = {
  Beef: "🥩", Chicken: "🍗", Dessert: "🍰", Lamb: "🍖", Miscellaneous: "🍽️",
  Pasta: "🍝", Pork: "🥓", Seafood: "🐟", Side: "🥗", Starter: "🥟",
  Vegan: "🌱", Vegetarian: "🥕", Breakfast: "🍳", Goat: "🍖"
};

// "200g" / "Chicken Breast" -> one ingredient object
function readIngredients(meal) {
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const name = (meal["strIngredient" + i] || "").trim();
    const measure = (meal["strMeasure" + i] || "").trim();
    if (name) {
      ingredients.push({
        // "Chicken Breast" -> "online-chicken-breast"
        id: "online-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        name: name,
        measure: measure   // free text from TheMealDB, e.g. "1 cup"
      });
    }
  }
  return ingredients;
}

// Long instruction text -> list of steps
function readInstructions(text) {
  return (text || "")
    .split(/\r?\n/)
    .map(function(line) {
      // remove "STEP 1", "1.", "1)" at the start of a line
      return line.replace(/^\s*(step\s*\d+[:.)]?|\d+[.)])\s*/i, "").trim();
    })
    .filter(function(line) { return line.length > 3; });
}

function convertMeal(meal) {
  const ingredients = readIngredients(meal);
  const category = meal.strCategory || "";

  // Everything in lower case in one string – easy to search
  const allText = (ingredients.map(function(ingredient) {
    return ingredient.name;
  }).join(", ") + ", " + category).toLowerCase();

  // Diet (guessed!)
  let diet = "vegetarian";
  if (wordLists.meat.test(allText) || ["beef", "chicken", "lamb", "pork", "goat"].includes(category.toLowerCase())) {
    diet = "meat";
  } else if (wordLists.fish.test(allText) || wordLists.crustaceans.test(allText) ||
             wordLists.molluscs.test(allText) || category === "Seafood") {
    diet = "pescatarian";
  } else if (category === "Vegan") {
    diet = "vegan";
  }

  // Halal (guessed!)
  let halalStatus = "suitable";
  if (wordLists.pork.test(allText) || wordLists.gelatine.test(allText) || category === "Pork") {
    halalStatus = "not-halal";
  } else if (wordLists.alcohol.test(allText)) {
    halalStatus = "contains-alcohol";
  } else if (diet === "meat") {
    halalStatus = "halal-meat-needed";
  } else if (wordLists.cheese.test(allText)) {
    halalStatus = "check-labels";
  }

  // Allergens (guessed!)
  const allergens = ALLERGEN_KEYS.filter(function(allergen) {
    return wordLists[allergen].test(allText);
  });

  const area = meal.strArea && meal.strArea !== "Unknown" ? meal.strArea + " " : "";

  const recipe = {
    id: ONLINE_ID_PREFIX + meal.idMeal,
    online: true,
    name: meal.strMeal,
    emoji: categoryEmojis[category] || "🍽️",
    image: meal.strMealThumb || "",
    description: area + (category ? category.toLowerCase() : "") +
      " recipe from TheMealDB.",
    mealType: category === "Breakfast" ? "breakfast" : "main",
    servings: null,          // TheMealDB does not say how many people
    preparationTime: null,   // ...or how long it takes (estimated below)
    ingredients: ingredients,
    pantryStaples: [],
    instructions: readInstructions(meal.strInstructions),
    diet: diet,
    allergens: allergens,
    halalStatus: halalStatus,
    health: [],
    category: category,
    area: meal.strArea || "",
    sourceUrl: meal.strSource || "https://www.themealdb.com/meal/" + meal.idMeal,
    youtubeUrl: meal.strYoutube || ""
  };

  // Does it meet the Tomorrow's Plate standard? (see part 3)
  const check = checkPlateStandard(recipe, meal.strInstructions || "");
  recipe.plateCheck = check;
  recipe.health = check.health;
  recipe.preparationTime = check.minutes;   // an estimate!
  return recipe;
}

// The 14 allergens we look for (same keys as in recipes.js)
const ALLERGEN_KEYS = [
  "gluten", "milk", "eggs", "peanuts", "nuts", "soy", "sesame", "fish",
  "crustaceans", "molluscs", "celery", "mustard", "lupin", "sulphites"
];




// ---------- 3. The Tomorrow's Plate standard ----------
//
// Every online recipe must pass ALL of these rules
// to get the "✅ Tomorrow's Plate approved" badge:
//
//   1. Main meal, no dessert
//   2. Cheap: no expensive ingredients (lamb, prawns, saffron, steak …)
//   3. Simple: at most 12 ingredients
//   4. Quick: about 45 minutes or less (estimated), nothing overnight
//   5. Healthy: at least 2 vegetables / legumes / whole grains,
//      at most 1 "treat" ingredient (cream, butter, sugar …), not deep-fried
//   6. Good for body & brain: at least one of brain food, strong bones, fibre
//   7. Eco: at most one kind of meat, at most one processed meat
//      (bacon, sausages, ham …)

const STANDARD = {
  maxIngredients: 12,
  maxMinutes: 45,
  minPlantFoods: 2,
  maxTreats: 1,
  maxMeatKinds: 1,
  maxProcessedMeat: 1
};

const standardWords = {
  expensive: /\b(lamb|mutton|veal|duck|venison|goat|rabbit|lobster|crab|prawns?|shrimps?|scallops?|mussels?|oysters?|clams?|squid|octopus|langoustines?|saffron|truffles?|sirloin|ribeye|rib eye|fillet steak|beef fillet|champagne|cognac|pine nuts|foie gras|caviar|prosciutto|parma ham|monkfish|sea bass|halibut|swordfish)\b/,
  treat: /\b(butter|unsalted butter|salted butter|double cream|heavy cream|single cream|whipping cream|cream|sugar|caster sugar|icing sugar|brown sugar|granulated sugar|golden syrup|condensed milk|puff pastry|shortcrust pastry|lard|chocolate|dark chocolate|mayonnaise|ghee)\b/,
  // these contain a "treat" word but are fine
  notATreat: /\b(peanut butter|butter beans|coconut cream|cream cheese|sour cream|greek yogh?urt)\b/,
  deepFried: /deep[- ]?fr(y|ied|ying)|deep[- ]fat|fryer/,
  processedMeat: /\b(bacon|sausages?|ham|gammon|salami|chorizo|pepperoni|black pudding|hot dogs?|pancetta|frankfurters?|spam)\b/,
  overnight: /overnight|\bfor (a few|several) hours\b/,
  plant: /\b(spinach|kale|broccoli|cabbage|carrots?|(red|green|yellow|bell|sweet|orange) peppers?|peppers|tomato(es)?|tomato puree|plum tomatoes|chopped tomatoes|cherry tomatoes|courgettes?|zucchini|aubergines?|eggplant|mushrooms?|peas|frozen peas|beans|kidney beans|black beans|green beans|cannellini beans|butter beans|lentils|red lentils|green lentils|chickpeas|sweet potato(es)?|potato(es)?|squash|butternut squash|pumpkin|cauliflower|leeks?|celery|cucumber|lettuce|avocado|sweetcorn|baby corn|beetroot|asparagus|okra|apples?|bananas?|berries|blueberries|strawberries|oats|rolled oats|brown rice|quinoa|wholemeal|bulgur|barley|tofu|edamame|pak choi|bok choy|chard|rocket|watercress|parsnips?|turnips?|swede|fennel|radish(es)?|mangetout|sugar snap peas|bean sprouts|spring onions?)\b/,
  brain: /\b(salmon|mackerel|sardines?|trout|herring|tuna|walnuts?|eggs?|spinach|kale|broccoli|blueberries|berries|oats|avocado|lentils|pumpkin seeds|flaxseed|chia seeds)\b/,
  bones: /\b(yogh?urt|greek yogh?urt|milk|cheese|feta|mozzarella|cheddar|parmesan|tofu|kale|broccoli|spinach|sardines|almonds|sesame|tahini|chickpeas|cannellini beans|white beans)\b/,
  fibre: /\b(lentils|chickpeas|beans|oats|wholemeal|brown rice|quinoa|barley|bulgur|peas|sweet potato(es)?)\b/,
  protein: /\b(chicken|beef|pork|turkey|eggs?|lentils|chickpeas|beans|tofu|paneer|halloumi|salmon|tuna|cod|haddock|mackerel|sardines|greek yogh?urt)\b/
};

// Kinds of meat (for the eco rule)
const meatKinds = {
  chicken: /\bchicken\b/,
  beef: /\b(beef|steak|mince|minced beef)\b/,
  pork: /\b(pork|bacon|ham|gammon|chorizo|sausages?|pancetta|salami)\b/,
  turkey: /\bturkey\b/,
  lamb: /\b(lamb|mutton)\b/
};

const wordNumbers = { a: 1, an: 1, one: 1, two: 2, three: 3, half: 0.5 };

// Guesses the cooking time in minutes (TheMealDB does not say it)
function estimateMinutes(ingredientCount, steps, instructionText) {
  // basic guess: more ingredients and steps = more work
  let estimate = 10 + 2 * ingredientCount + 3 * steps;

  // the longest time that is written in the text, e.g. "simmer for 30 minutes"
  const text = instructionText.toLowerCase();
  let longest = 0;

  (text.match(/\d+\s*(-|to)?\s*\d*\s*(mins?|minutes)/g) || []).forEach(function(found) {
    const numbers = found.match(/\d+/g).map(Number);
    longest = Math.max(longest, Math.max.apply(null, numbers));
  });

  (text.match(/(\d+(\.\d+)?|an|a|one|two|three|half an?)\s*(hours?|hrs?)/g) || []).forEach(function(found) {
    const first = found.split(/\s+/)[0];
    const hours = found.startsWith("half") ? 0.5 : (Number(first) || wordNumbers[first] || 1);
    longest = Math.max(longest, hours * 60);
  });

  estimate = Math.max(estimate, longest + 10);
  return Math.ceil(estimate / 5) * 5;   // round up to 5 minutes
}

function countMatches(ingredientNames, regex, exception) {
  return ingredientNames.filter(function(name) {
    return regex.test(name) && !(exception && exception.test(name));
  }).length;
}

// Checks one recipe. Returns:
//   approved:  true / false
//   failed:    which rules it broke (for us, to understand the result)
//   highlights: short "why it's good" lines for the recipe page
function checkPlateStandard(recipe, instructionText) {
  const names = recipe.ingredients.map(function(i) { return i.name.toLowerCase(); });
  const allNames = names.join(", ");
  const failed = [];

  // 1. Main meal
  if (recipe.category === "Dessert") {
    failed.push("dessert");
  }

  // 2. Cheap
  if (standardWords.expensive.test(allNames)) {
    failed.push("expensive ingredient");
  }

  // 3. Simple
  if (names.length > STANDARD.maxIngredients) {
    failed.push("more than " + STANDARD.maxIngredients + " ingredients");
  }

  // 4. Quick
  const minutes = estimateMinutes(names.length, recipe.instructions.length, instructionText);
  if (minutes > STANDARD.maxMinutes || standardWords.overnight.test(instructionText.toLowerCase())) {
    failed.push("takes too long");
  }

  // 5. Healthy
  const plantFoods = countMatches(names, standardWords.plant);
  const treats = countMatches(names, standardWords.treat, standardWords.notATreat);
  if (plantFoods < STANDARD.minPlantFoods) {
    failed.push("too few vegetables / legumes");
  }
  if (treats > STANDARD.maxTreats) {
    failed.push("too much cream, butter or sugar");
  }
  if (standardWords.deepFried.test(instructionText.toLowerCase())) {
    failed.push("deep-fried");
  }

  // 6. Brain food, strong bones, fibre, protein – like our own labels
  const health = [];
  if (standardWords.brain.test(allNames)) { health.push("brain"); }
  if (standardWords.bones.test(allNames)) { health.push("bones"); }
  if (standardWords.protein.test(allNames)) { health.push("protein"); }
  if (standardWords.fibre.test(allNames) || plantFoods >= 4) { health.push("fibre"); }
  if (!health.some(function(h) { return h !== "protein"; })) {
    failed.push("no brain food, bone or fibre benefit");
  }

  // 7. Eco
  const kindsOfMeat = Object.keys(meatKinds).filter(function(kind) {
    return meatKinds[kind].test(allNames);
  });
  if (kindsOfMeat.length > STANDARD.maxMeatKinds) {
    failed.push("more than one kind of meat");
  }
  if (countMatches(names, standardWords.processedMeat) > STANDARD.maxProcessedMeat) {
    failed.push("too much processed meat");
  }

  return {
    approved: failed.length === 0,
    failed: failed,
    minutes: minutes,
    health: health,
    highlights: [
      "💶 No expensive ingredients",
      "🧩 " + names.length + " ingredients",
      "⏱ About " + minutes + " minutes",
      "🥦 " + plantFoods + " vegetables, legumes or whole grains"
    ]
  };
}


// ---------- 4. Remember online recipes in the browser ----------

function loadSavedOnlineRecipes() {
  try {
    const saved = JSON.parse(localStorage.getItem(ONLINE_RECIPES_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];   // broken data -> start fresh
  }
}

// Save (or update) one online recipe. Newest first.
// Recipes that are in the meal plan are never thrown away.
function saveOnlineRecipe(recipe) {
  const planIds = JSON.parse(localStorage.getItem("tomorrows-plate-meal-plan") || "[]");

  let saved = loadSavedOnlineRecipes().filter(function(r) {
    return r.id !== recipe.id;
  });
  saved.unshift(recipe);

  while (saved.length > MAX_SAVED_ONLINE) {
    const index = saved.findLastIndex(function(r) {
      return !planIds.includes(r.id);
    });
    if (index === -1) { break; }
    saved.splice(index, 1);
  }

  localStorage.setItem(ONLINE_RECIPES_KEY, JSON.stringify(saved));
}

// Used by getRecipeById() in calculator.js:
// first the recipes you opened or planned, then the catalogue
function getSavedOnlineRecipe(recipeId) {
  const saved = loadSavedOnlineRecipes().find(function(recipe) {
    return recipe.id === recipeId;
  });
  if (saved) {
    return saved;
  }
  const catalog = readCatalogFromBrowser();
  return catalog
    ? catalog.recipes.find(function(recipe) { return recipe.id === recipeId; }) || null
    : null;
}

// The message we show when TheMealDB can't be reached
const ONLINE_ERROR_MESSAGE =
  "😕 Online recipes can't be loaded right now (no internet, or TheMealDB is down). " +
  "All Tomorrow's Plate recipes still work – try again in a moment.";
