// =====================================================
// Tomorrow's Plate – more "cook once, eat twice" recipes
// 4 new leftover chains (8 recipes). Day 1 makes a bit more,
// day 2 uses it up – that saves time, money and food waste.
//
//   🥕 Roasted veggies & chickpeas   → Roasted veggie & feta pasta
//   🫘 Green lentil & veggie stew    → Lentil, cucumber & feta salad
//   🥔 Potatoes with herb quark      → Potato & spinach frittata
//   🌶️ Chili con carne with rice     → Chili burrito wraps
//
// This file is loaded AFTER recipes.js and adds to it,
// so your own recipes.js (with your photos) stays untouched.
// Same fields as in recipes.js – see the explanation there.
// =====================================================


// ---------- New ingredients (prices are estimates – please check at ALDI) ----------

const morePrices = {
  "zucchini":      { name: "Zucchini", packageSize: 500, unit: "g", packagePrice: 1.29, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "green-lentils": { name: "Green / brown lentils", packageSize: 500, unit: "g", packagePrice: 1.49, store: "ALDI SÜD", checkedOn: null, estimated: true },
  "quark":         { name: "Low-fat quark", packageSize: 500, unit: "g", packagePrice: 0.99, store: "ALDI SÜD", checkedOn: null, estimated: true }
};

// Only add a price if it isn't in prices.js yet (your checked prices win)
Object.keys(morePrices).forEach(function(id) {
  if (!ingredientPrices[id]) {
    ingredientPrices[id] = morePrices[id];
  }
});


// ---------- The 8 new recipes ----------

const moreRecipes = [

  // ===== Chain A: roasted vegetables =====
  {
    id: "roasted-veggie-tray",
    name: "Roasted Veggies & Crispy Chickpeas",
    emoji: "🥕",
    image: "https://images.unsplash.com/photo-1534441596-341c8d7d0e51?w=900&q=70&auto=format&fit=crop",
    description: "One big tray, almost no work. Roast double the veggies – tomorrow they become a pasta.",
    mealType: "main",
    servings: 2,
    preparationTime: 40,
    ingredients: [
      { id: "sweet-potato", name: "Sweet potatoes (half is for tomorrow)", quantity: 500, unit: "g" },
      { id: "zucchini", name: "Zucchini (half is for tomorrow)", quantity: 500, unit: "g" },
      { id: "bell-pepper", name: "Bell peppers", quantity: 2, unit: "pcs" },
      { id: "onion", name: "Onion", quantity: 150, unit: "g" },
      { id: "chickpeas", name: "Chickpeas", quantity: 1, unit: "can" },
      { id: "lemon", name: "Lemon", quantity: 1, unit: "pcs" },
      { id: "olive-oil", name: "Olive oil", quantity: 30, unit: "ml" }
    ],
    pantryStaples: ["Salt", "Pepper", "Paprika powder", "Cumin"],
    instructions: [
      "Heat the oven to 220 °C (200 °C fan).",
      "Cut the sweet potatoes, zucchini, peppers and onion into bite-size pieces.",
      "Drain and rinse the chickpeas and pat them dry.",
      "Mix everything with the olive oil, salt, pepper, paprika and cumin on two baking trays.",
      "Roast for 25–30 minutes, turning once, until golden and soft.",
      "Put about 400 g of the vegetables aside for tomorrow. Let them cool, then keep them covered in the fridge.",
      "Serve the rest with a squeeze of lemon."
    ],
    diet: "vegan",
    allergens: [],
    halalStatus: "suitable",
    health: ["brain", "fibre", "protein"],
    healthNote: "Sweet potatoes and peppers are full of vitamin A and C for your immune system. Chickpeas give plant protein and fibre that keep you full during long study days.",
    ecoTip: "Two trays in the oven at once uses the same energy as one – and tomorrow you don't need to cook vegetables at all.",
    mealPrepFriendly: true,
    makesLeftovers: true,
    leftoverId: "roasted-veggies",
    nextDayRecipe: "roasted-veggie-feta-pasta"
  },
  {
    id: "roasted-veggie-feta-pasta",
    name: "Roasted Veggie & Feta Pasta",
    emoji: "🍝",
    image: "https://images.unsplash.com/photo-1630492782892-74f99406dc59?w=900&q=70&auto=format&fit=crop",
    description: "Yesterday's roasted veggies + pasta + feta = dinner in 15 minutes.",
    mealType: "main",
    servings: 2,
    preparationTime: 15,
    ingredients: [
      { id: "roasted-veggies", name: "Roasted vegetables from yesterday", quantity: 400, unit: "g", fromLeftovers: true },
      { id: "wholegrain-pasta", name: "Whole-grain pasta", quantity: 160, unit: "g" },
      { id: "frozen-spinach", name: "Frozen spinach", quantity: 150, unit: "g" },
      { id: "feta", name: "Feta cheese", quantity: 100, unit: "g" },
      { id: "olive-oil", name: "Olive oil", quantity: 10, unit: "ml" }
    ],
    pantryStaples: ["Salt", "Pepper", "Chilli flakes"],
    instructions: [
      "Cook the pasta according to the package instructions.",
      "Warm the roasted vegetables and the spinach in a pan with the olive oil for 5 minutes.",
      "Keep a cup of pasta water, then drain the pasta.",
      "Mix the pasta into the pan with a little pasta water.",
      "Crumble the feta over the top and serve."
    ],
    diet: "vegetarian",
    allergens: ["gluten", "milk"],
    halalStatus: "check-labels",
    health: ["bones", "fibre", "brain"],
    healthNote: "Feta and spinach give calcium for strong bones, whole-grain pasta gives slow energy for your brain.",
    ecoTip: "Nothing from yesterday goes in the bin – and the pasta is ready before the delivery app would even arrive.",
    mealPrepFriendly: false,
    usesLeftovers: true,
    leftoverId: "roasted-veggies"
  },

  // ===== Chain B: cooked lentils =====
  {
    id: "green-lentil-stew",
    name: "Green Lentil & Veggie Stew",
    emoji: "🫘",
    image: "https://images.unsplash.com/photo-1604579278540-db35e2fa658a?w=900&q=70&auto=format&fit=crop",
    description: "A warming, cheap stew. Cook all the lentils at once – half goes into tomorrow's salad.",
    mealType: "main",
    servings: 2,
    preparationTime: 35,
    ingredients: [
      { id: "green-lentils", name: "Green lentils (half is for tomorrow)", quantity: 300, unit: "g" },
      { id: "carrots", name: "Carrots", quantity: 300, unit: "g" },
      { id: "onion", name: "Onion", quantity: 150, unit: "g" },
      { id: "garlic", name: "Garlic", quantity: 2, unit: "cloves" },
      { id: "passata", name: "Passata", quantity: 500, unit: "g" },
      { id: "frozen-spinach", name: "Frozen spinach", quantity: 225, unit: "g" },
      { id: "olive-oil", name: "Olive oil", quantity: 15, unit: "ml" }
    ],
    pantryStaples: ["Salt", "Pepper", "Vegetable stock", "Dried thyme"],
    instructions: [
      "Rinse the lentils and cook them in plenty of water for about 25 minutes until soft but not mushy. Drain.",
      "Meanwhile chop the carrots, onion and garlic and cook them in the olive oil for 8 minutes.",
      "Put about 400 g of the cooked lentils aside for tomorrow. Let them cool and keep them covered in the fridge.",
      "Add the rest of the lentils, the passata, the spinach, a splash of stock and the thyme to the vegetables.",
      "Simmer for 10 minutes, season and serve."
    ],
    diet: "vegan",
    allergens: [],
    halalStatus: "suitable",
    health: ["brain", "fibre", "protein"],
    healthNote: "Lentils are rich in iron and folate, which help against tiredness and support concentration.",
    ecoTip: "Lentils are one of the most climate-friendly protein sources – and cooking them once for two days saves energy.",
    mealPrepFriendly: true,
    makesLeftovers: true,
    leftoverId: "cooked-lentils",
    nextDayRecipe: "lentil-feta-salad"
  },
  {
    id: "lentil-feta-salad",
    name: "Lentil, Cucumber & Feta Salad",
    emoji: "🥗",
    image: "https://images.unsplash.com/photo-1702650657375-934239d8b472?w=900&q=70&auto=format&fit=crop",
    description: "A fresh no-cook lunch box from yesterday's lentils – perfect for uni or the office.",
    mealType: "main",
    servings: 2,
    preparationTime: 10,
    ingredients: [
      { id: "cooked-lentils", name: "Cooked lentils from yesterday", quantity: 400, unit: "g", fromLeftovers: true },
      { id: "cucumber", name: "Cucumber", quantity: 1, unit: "pcs" },
      { id: "bell-pepper", name: "Bell pepper", quantity: 1, unit: "pcs" },
      { id: "spring-onions", name: "Spring onions", quantity: 1, unit: "bunch" },
      { id: "feta", name: "Feta cheese", quantity: 100, unit: "g" },
      { id: "lemon", name: "Lemon", quantity: 1, unit: "pcs" },
      { id: "olive-oil", name: "Olive oil", quantity: 20, unit: "ml" }
    ],
    pantryStaples: ["Salt", "Pepper", "Dried mint or parsley"],
    instructions: [
      "Dice the cucumber and pepper, slice the spring onions.",
      "Mix the lemon juice, olive oil, salt, pepper and herbs in a big bowl.",
      "Add the lentils and vegetables and mix well.",
      "Crumble the feta over the top. Eat now or pack it into a lunch box."
    ],
    diet: "vegetarian",
    allergens: ["milk"],
    halalStatus: "check-labels",
    health: ["bones", "fibre", "protein"],
    healthNote: "Lentils and feta together give lots of protein, and the lemon's vitamin C helps your body take up the iron from the lentils.",
    ecoTip: "No stove needed today – and a homemade lunch box saves packaging from the canteen or bakery.",
    mealPrepFriendly: true,
    usesLeftovers: true,
    leftoverId: "cooked-lentils"
  },

  // ===== Chain C: boiled potatoes =====
  {
    id: "potatoes-herb-quark",
    name: "Potatoes with Herb Quark & Cucumber",
    emoji: "🥔",
    image: "https://images.unsplash.com/photo-1593895648796-9139c6bee45c?w=900&q=70&auto=format&fit=crop",
    description: "The cheap German classic. Boil double the potatoes – tomorrow they make a frittata.",
    mealType: "main",
    servings: 2,
    preparationTime: 25,
    ingredients: [
      { id: "potatoes", name: "Potatoes (half is for tomorrow)", quantity: 1000, unit: "g" },
      { id: "quark", name: "Low-fat quark", quantity: 500, unit: "g" },
      { id: "cucumber", name: "Cucumber", quantity: 1, unit: "pcs" },
      { id: "spring-onions", name: "Spring onions", quantity: 1, unit: "bunch" },
      { id: "flaxseed", name: "Ground flaxseed", quantity: 15, unit: "g" },
      { id: "olive-oil", name: "Olive oil", quantity: 10, unit: "ml" }
    ],
    pantryStaples: ["Salt", "Pepper", "Dried chives or dill"],
    instructions: [
      "Wash the potatoes and boil them with their skin for about 20 minutes until soft.",
      "Meanwhile mix the quark with a splash of water, the olive oil, salt, pepper and herbs.",
      "Grate half of the cucumber into the quark, slice the rest. Slice the spring onions and add them.",
      "Put about 500 g of the potatoes aside for tomorrow. Let them cool and keep them in the fridge.",
      "Serve the rest of the potatoes with the quark, the cucumber slices and the flaxseed on top."
    ],
    diet: "vegetarian",
    allergens: ["milk"],
    halalStatus: "check-labels",
    health: ["bones", "protein", "brain"],
    healthNote: "Quark is full of protein and calcium for strong bones. Flaxseed adds omega-3 fats for your brain.",
    ecoTip: "Potatoes are local, cheap and climate-friendly. Boiling extra today saves a whole cooking step tomorrow.",
    mealPrepFriendly: false,
    makesLeftovers: true,
    leftoverId: "cooked-potatoes",
    nextDayRecipe: "potato-spinach-frittata"
  },
  {
    id: "potato-spinach-frittata",
    name: "Potato & Spinach Frittata",
    emoji: "🍳",
    image: "https://images.unsplash.com/photo-1607877200978-3cab430e00cd?w=900&q=70&auto=format&fit=crop",
    description: "Yesterday's potatoes, eggs and spinach in one pan. Tastes great cold, too.",
    mealType: "main",
    servings: 2,
    preparationTime: 20,
    ingredients: [
      { id: "cooked-potatoes", name: "Boiled potatoes from yesterday", quantity: 500, unit: "g", fromLeftovers: true },
      { id: "eggs", name: "Eggs", quantity: 6, unit: "pcs" },
      { id: "frozen-spinach", name: "Frozen spinach", quantity: 150, unit: "g" },
      { id: "onion", name: "Onion", quantity: 100, unit: "g" },
      { id: "milk", name: "Milk", quantity: 50, unit: "ml" },
      { id: "olive-oil", name: "Olive oil", quantity: 15, unit: "ml" }
    ],
    pantryStaples: ["Salt", "Pepper", "Nutmeg"],
    instructions: [
      "Slice the potatoes and the onion.",
      "Fry them in the olive oil in a non-stick pan for 6–8 minutes until golden.",
      "Add the spinach and let it thaw in the pan.",
      "Whisk the eggs with the milk, salt, pepper and a little nutmeg and pour it over.",
      "Put a lid on and cook on low heat for 8–10 minutes until the eggs are set."
    ],
    diet: "vegetarian",
    allergens: ["eggs", "milk"],
    halalStatus: "suitable",
    health: ["brain", "protein", "bones"],
    healthNote: "Eggs contain choline, which your brain needs for memory. Spinach adds iron and calcium.",
    ecoTip: "Cold potatoes are perfect for frying – so the leftovers make the dish even better.",
    mealPrepFriendly: true,
    usesLeftovers: true,
    leftoverId: "cooked-potatoes"
  },

  // ===== Chain D: chili =====
  {
    id: "chili-con-carne-rice",
    name: "Chili con Carne with Rice",
    emoji: "🌶️",
    image: "https://images.unsplash.com/photo-1576020956260-490f5c5fc892?w=900&q=70&auto=format&fit=crop",
    description: "Half the meat, lots of beans – cheaper and greener. Make a big pot for tomorrow's wraps.",
    mealType: "main",
    servings: 2,
    preparationTime: 40,
    ingredients: [
      { id: "beef-mince", name: "Beef mince", quantity: 250, unit: "g" },
      { id: "kidney-beans", name: "Kidney beans", quantity: 2, unit: "can" },
      { id: "sweetcorn", name: "Sweetcorn", quantity: 1, unit: "can" },
      { id: "passata", name: "Passata", quantity: 500, unit: "g" },
      { id: "bell-pepper", name: "Bell pepper", quantity: 1, unit: "pcs" },
      { id: "onion", name: "Onion", quantity: 150, unit: "g" },
      { id: "garlic", name: "Garlic", quantity: 2, unit: "cloves" },
      { id: "rice", name: "Rice", quantity: 150, unit: "g" },
      { id: "olive-oil", name: "Olive oil", quantity: 10, unit: "ml" }
    ],
    pantryStaples: ["Salt", "Pepper", "Chilli powder", "Cumin", "Paprika powder"],
    instructions: [
      "Cook the rice according to the package instructions.",
      "Chop the onion, garlic and pepper.",
      "Brown the mince in the olive oil, then add the onion, garlic and pepper for 5 minutes.",
      "Add the spices, passata, drained beans and sweetcorn. Simmer for 20 minutes.",
      "Put about 400 g of chili aside for tomorrow. Let it cool and keep it covered in the fridge.",
      "Serve the rest with the rice."
    ],
    diet: "meat",
    allergens: [],
    halalStatus: "halal-meat-needed",
    health: ["protein", "fibre", "brain"],
    healthNote: "Beef gives iron and vitamin B12 for energy and focus, the beans add fibre and even more protein.",
    ecoTip: "Using half beans, half meat cuts the CO₂ of this dish almost in half – and it still tastes like the real thing.",
    mealPrepFriendly: true,
    makesLeftovers: true,
    leftoverId: "chili",
    nextDayRecipe: "chili-burrito-wraps"
  },
  {
    id: "chili-burrito-wraps",
    name: "Chili Burrito Wraps",
    emoji: "🌯",
    image: "https://images.unsplash.com/photo-1731090389603-d63060ee08a6?w=900&q=70&auto=format&fit=crop",
    description: "Warm up yesterday's chili, wrap it with crunchy veggies and yogurt – done in 10 minutes.",
    mealType: "main",
    servings: 2,
    preparationTime: 10,
    ingredients: [
      { id: "chili", name: "Chili from yesterday", quantity: 400, unit: "g", fromLeftovers: true },
      { id: "wholegrain-wraps", name: "Whole-grain wraps", quantity: 4, unit: "pcs" },
      { id: "cucumber", name: "Cucumber", quantity: 0.5, unit: "pcs" },
      { id: "carrots", name: "Carrots", quantity: 100, unit: "g" },
      { id: "yogurt", name: "Plain yogurt", quantity: 100, unit: "g" }
    ],
    pantryStaples: ["Salt", "Lime or lemon juice (optional)"],
    instructions: [
      "Warm the chili in a pan or the microwave until it is steaming hot.",
      "Grate the carrot and cut the cucumber into sticks.",
      "Warm the wraps for a few seconds in a dry pan.",
      "Fill each wrap with chili, vegetables and a spoon of yogurt, then roll it up."
    ],
    diet: "meat",
    allergens: ["gluten", "milk"],
    halalStatus: "halal-meat-needed",
    health: ["protein", "fibre", "bones"],
    healthNote: "Yogurt adds calcium for your bones, the raw vegetables give vitamins and crunch.",
    ecoTip: "Leftover chili often gets thrown away – rolled into wraps it becomes a completely new meal.",
    mealPrepFriendly: false,
    usesLeftovers: true,
    leftoverId: "chili"
  }
];

// Add them to the normal recipe list
moreRecipes.forEach(function(recipe) {
  if (!recipes.some(function(r) { return r.id === recipe.id; })) {
    recipes.push(recipe);
  }
});


// ---------- More options for "What's left from yesterday?" ----------

[
  { id: "roasted-veggies", name: "🥕 Roasted vegetables" },
  { id: "cooked-lentils", name: "🫘 Cooked lentils" },
  { id: "cooked-potatoes", name: "🥔 Boiled potatoes" },
  { id: "chili", name: "🌶️ Chili" }
].forEach(function(option) {
  if (!leftoverOptions.cooked.some(function(o) { return o.id === option.id; })) {
    leftoverOptions.cooked.push(option);
  }
});

["zucchini", "quark", "bell-pepper", "spring-onions", "kidney-beans", "sweetcorn", "wholegrain-pasta", "rice"]
  .forEach(function(id) {
    if (ingredientPrices[id] && !leftoverOptions.ingredients.includes(id)) {
      leftoverOptions.ingredients.push(id);
    }
  });
