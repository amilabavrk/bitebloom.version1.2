// =====================================================
// Tomorrow's plate – recipe database
// Every recipe is one object. The website reads everything
// (cards, filters, recipe page, shopping list) from here.
//
// Fields:
//   id              – unique name, used in links: recipe.html?id=...
//   emoji / image   – picture for the card (image is optional).
//                     image can be a file in images/ or a web address.
//                     Free photos from unsplash.com (free to use).
//   servings        – the ingredient amounts below are for this many servings
//   preparationTime – total minutes
//   ingredients     – id must match prices.js
//                     fromLeftovers: true = comes from yesterday, not bought
//   pantryStaples   – salt, spices … not counted in the price
//   diet            – "vegan" | "vegetarian" | "pescatarian" | "meat"
//   allergens       – the 14 EU allergens, same values as the form checkboxes
//   halalStatus     – "suitable"            = no meat, alcohol or gelatine
//                     "halal-meat-needed"   = okay if you buy halal-certified meat
//                     "check-labels"        = depends on the product (e.g. cheese rennet)
//                     "not-halal"           = contains pork – hidden when "halal" is ticked
//   health          – tags: "brain", "bones", "protein", "fibre"
//   makesLeftovers  – cook once, use the rest tomorrow (leftoverId + nextDayRecipe)
//   usesLeftovers   – this recipe uses a leftover (leftoverId)
// =====================================================

const recipes = [
  // ---------- 1 ----------
  {
    id: "tomato-lentil-pasta",
    name: "Tomato & Lentil Pasta",
    emoji: "🍝",
    image: "images/Creamy Tomato Pasta.avif",
    description: "A filling whole-grain pasta with a rich lentil sauce. Cook extra sauce for tomorrow!",
    mealType: "main",
    servings: 2,
    preparationTime: 30,
    ingredients: [
      { id: "wholegrain-pasta", name: "Whole-grain pasta", quantity: 160, unit: "g" },
      { id: "red-lentils", name: "Red lentils", quantity: 200, unit: "g" },
      { id: "passata", name: "Passata", quantity: 500, unit: "g" },
      { id: "carrots", name: "Carrots", quantity: 300, unit: "g" },
      { id: "onion", name: "Onion", quantity: 150, unit: "g" },
      { id: "garlic", name: "Garlic", quantity: 2, unit: "cloves" },
      { id: "olive-oil", name: "Olive oil", quantity: 20, unit: "ml" }
    ],
    pantryStaples: ["Salt", "Pepper", "Dried oregano"],
    instructions: [
      "Cook the pasta according to the package instructions.",
      "Chop the carrots and onion.",
      "Cook the vegetables in a pan with the olive oil.",
      "Add the lentils and passata with enough water.",
      "Simmer until the lentils are fully cooked (about 15 minutes).",
      "Set aside about 300 g of the sauce before mixing the rest with the pasta.",
      "Cool the reserved sauce promptly and refrigerate it in a covered container.",
      "Serve the remaining sauce with the pasta."
    ],
    diet: "vegan",
    allergens: ["gluten"],
    halalStatus: "suitable",
    health: ["brain", "fibre", "protein"],
    healthNote: "Lentils give plant protein and iron, which helps you stay focused. Whole-grain pasta releases energy slowly.",
    ecoTip: "Lentils need far less water and land than meat. The extra sauce becomes tomorrow's dinner.",
    mealPrepFriendly: true,
    makesLeftovers: true,
    leftoverId: "tomato-lentil-sauce",
    nextDayRecipe: "stuffed-sweet-potato"
  },

  // ---------- 2 ----------
  {
    id: "stuffed-sweet-potato",
    name: "Stuffed Sweet Potato",
    emoji: "🍠",
    image: "images/stuffed-sweet-potato.webp",
    description: "Baked sweet potato filled with yesterday's lentil sauce and cool yogurt.",
    mealType: "main",
    servings: 2,
    preparationTime: 45,
    ingredients: [
      { id: "sweet-potato", name: "Sweet potatoes", quantity: 500, unit: "g" },
      { id: "tomato-lentil-sauce", name: "Tomato-lentil sauce from yesterday", quantity: 300, unit: "g", fromLeftovers: true },
      { id: "yogurt", name: "Plain yogurt", quantity: 80, unit: "g" }
    ],
    pantryStaples: ["Salt", "Pepper"],
    instructions: [
      "Preheat the oven to 200°C.",
      "Wash and halve the sweet potatoes.",
      "Bake until tender, approximately 30–40 minutes.",
      "Reheat the refrigerated lentil sauce thoroughly until steaming hot.",
      "Fill the sweet potatoes with the sauce.",
      "Add yogurt and serve."
    ],
    diet: "vegetarian",
    allergens: ["milk"],
    halalStatus: "suitable",
    health: ["bones", "fibre"],
    healthNote: "Sweet potatoes bring magnesium and vitamin A; yogurt adds calcium for strong bones.",
    ecoTip: "Uses up yesterday's sauce, so nothing is thrown away.",
    mealPrepFriendly: true,
    usesLeftovers: true,
    leftoverId: "tomato-lentil-sauce"
  },

  // ---------- 3 ----------
  {
    id: "apple-walnut-overnight-oats",
    name: "Apple & Walnut Overnight Oats",
    emoji: "🥣",
    image: "images/overnight-oats.avif",
    description: "Prepare it in the evening, grab it in the morning. Breakfast in 0 minutes!",
    mealType: "breakfast",
    servings: 2,
    preparationTime: 10,
    ingredients: [
      { id: "rolled-oats", name: "Rolled oats", quantity: 100, unit: "g" },
      { id: "milk", name: "Milk", quantity: 250, unit: "ml" },
      { id: "yogurt", name: "Plain yogurt", quantity: 150, unit: "g" },
      { id: "apple", name: "Apple", quantity: 200, unit: "g" },
      { id: "walnuts", name: "Walnuts", quantity: 30, unit: "g" },
      { id: "flaxseed", name: "Ground flaxseed", quantity: 20, unit: "g" }
    ],
    pantryStaples: ["Cinnamon", "Honey (optional)"],
    instructions: [
      "Mix the oats, milk, yogurt and flaxseed in two jars.",
      "Grate half of the apple into the mixture and add a pinch of cinnamon.",
      "Close the jars and leave them in the fridge overnight.",
      "In the morning, top with the rest of the apple (chopped) and the walnuts."
    ],
    diet: "vegetarian",
    allergens: ["gluten", "milk", "nuts"],
    halalStatus: "suitable",
    health: ["brain", "bones", "fibre"],
    healthNote: "Walnuts and flaxseed contain plant omega-3 fats for your brain. Milk and yogurt give calcium for your bones.",
    ecoTip: "Use apples from Germany – they are in season and travel only a short way.",
    mealPrepFriendly: true
  },

  // ---------- 4 ----------
  {
    id: "vegetable-rice-bowl",
    name: "Vegetable Rice Bowl",
    emoji: "🍚",
    image: "images/Vegetable Rice Bowl.avif",
    description: "Colourful bowl with chickpeas, broccoli and sesame. Cook double rice for tomorrow!",
    mealType: "main",
    servings: 2,
    preparationTime: 25,
    ingredients: [
      { id: "rice", name: "Rice (half is for tomorrow)", quantity: 300, unit: "g" },
      { id: "chickpeas", name: "Chickpeas", quantity: 1, unit: "can" },
      { id: "broccoli", name: "Broccoli", quantity: 300, unit: "g" },
      { id: "carrots", name: "Carrots", quantity: 200, unit: "g" },
      { id: "garlic", name: "Garlic", quantity: 1, unit: "cloves" },
      { id: "soy-sauce", name: "Soy sauce", quantity: 30, unit: "ml" },
      { id: "sesame", name: "Sesame seeds", quantity: 10, unit: "g" },
      { id: "olive-oil", name: "Olive oil", quantity: 15, unit: "ml" }
    ],
    pantryStaples: ["Salt", "Paprika powder"],
    instructions: [
      "Cook all of the rice. Put half of it aside to cool.",
      "Cut the broccoli into small florets and the carrots into thin slices.",
      "Drain and rinse the chickpeas.",
      "Fry the vegetables and chickpeas in the oil for 8 minutes, add garlic and paprika.",
      "Add the soy sauce and stir for 1 minute.",
      "Serve on half of the rice and sprinkle with sesame.",
      "Refrigerate the cooled leftover rice within 1 hour in a closed container."
    ],
    diet: "vegan",
    allergens: ["soy", "gluten", "sesame"],
    halalStatus: "suitable",
    health: ["bones", "protein", "fibre"],
    healthNote: "Broccoli and sesame contain calcium; chickpeas add protein and magnesium.",
    ecoTip: "Cooking rice once for two meals saves energy and time.",
    mealPrepFriendly: true,
    makesLeftovers: true,
    leftoverId: "cooked-rice",
    nextDayRecipe: "veggie-fried-rice"
  },

  // ---------- 5 ----------
  {
    id: "veggie-fried-rice",
    name: "Veggie Fried Rice with Egg",
    emoji: "🍳",
    image: "images/fried-rice.avif",
    description: "The best way to use yesterday's rice – ready in 15 minutes.",
    mealType: "main",
    servings: 2,
    preparationTime: 15,
    ingredients: [
      { id: "cooked-rice", name: "Cooked rice from yesterday", quantity: 450, unit: "g", fromLeftovers: true },
      { id: "eggs", name: "Eggs", quantity: 3, unit: "pcs" },
      { id: "frozen-peas", name: "Frozen peas", quantity: 150, unit: "g" },
      { id: "carrots", name: "Carrots", quantity: 100, unit: "g" },
      { id: "spring-onions", name: "Spring onions", quantity: 1, unit: "bunch" },
      { id: "soy-sauce", name: "Soy sauce", quantity: 20, unit: "ml" },
      { id: "olive-oil", name: "Olive oil", quantity: 10, unit: "ml" }
    ],
    pantryStaples: ["Pepper"],
    instructions: [
      "Dice the carrots and slice the spring onions.",
      "Fry the carrots in the oil for 3 minutes, then add the peas.",
      "Push the vegetables to the side, crack in the eggs and scramble them.",
      "Add the cold rice and fry everything until the rice is steaming hot.",
      "Season with soy sauce, pepper and the spring onions."
    ],
    diet: "vegetarian",
    allergens: ["eggs", "soy", "gluten"],
    halalStatus: "suitable",
    health: ["brain", "protein"],
    healthNote: "Eggs contain choline and vitamin D – good for your brain and your bones.",
    ecoTip: "Frozen peas keep for months, so you only use what you need.",
    mealPrepFriendly: false,
    usesLeftovers: true,
    leftoverId: "cooked-rice"
  },

  // ---------- 6 ----------
  {
    id: "chickpea-spinach-curry",
    name: "Chickpea & Spinach Curry",
    emoji: "🍛",
    image: "images/chickpea-curry.avif",
    description: "Creamy coconut curry that tastes even better the next day.",
    mealType: "main",
    servings: 2,
    preparationTime: 25,
    ingredients: [
      { id: "chickpeas", name: "Chickpeas", quantity: 1, unit: "can" },
      { id: "frozen-spinach", name: "Frozen spinach", quantity: 225, unit: "g" },
      { id: "coconut-milk", name: "Coconut milk", quantity: 200, unit: "ml" },
      { id: "passata", name: "Passata", quantity: 250, unit: "g" },
      { id: "onion", name: "Onion", quantity: 100, unit: "g" },
      { id: "garlic", name: "Garlic", quantity: 2, unit: "cloves" },
      { id: "rice", name: "Rice", quantity: 150, unit: "g" },
      { id: "olive-oil", name: "Olive oil", quantity: 10, unit: "ml" }
    ],
    pantryStaples: ["Curry powder (check label for mustard)", "Salt"],
    instructions: [
      "Start cooking the rice.",
      "Chop the onion and garlic and fry them in the oil for 3 minutes.",
      "Add 2 teaspoons of curry powder and stir for 30 seconds.",
      "Add the passata, coconut milk, drained chickpeas and frozen spinach.",
      "Simmer for 10–15 minutes and season with salt.",
      "Serve with the rice."
    ],
    diet: "vegan",
    allergens: ["mustard"],
    halalStatus: "suitable",
    health: ["bones", "protein", "fibre"],
    healthNote: "Spinach and chickpeas are rich in magnesium, which your bones need together with calcium.",
    ecoTip: "Use the other half of the coconut milk in your oats or freeze it.",
    mealPrepFriendly: true
  },

  // ---------- 7 ----------
  {
    id: "salmon-potato-traybake",
    name: "Salmon & Potato Tray Bake",
    emoji: "🐟",
    image: "images/salmon-potatoes.webp",
    description: "One tray, almost no washing up. Omega-3 power for exam week.",
    mealType: "main",
    servings: 2,
    preparationTime: 35,
    ingredients: [
      { id: "salmon", name: "Frozen salmon fillets", quantity: 250, unit: "g" },
      { id: "potatoes", name: "Potatoes", quantity: 500, unit: "g" },
      { id: "broccoli", name: "Broccoli", quantity: 300, unit: "g" },
      { id: "lemon", name: "Lemon", quantity: 1, unit: "pcs" },
      { id: "olive-oil", name: "Olive oil", quantity: 20, unit: "ml" }
    ],
    pantryStaples: ["Salt", "Pepper", "Dried dill"],
    instructions: [
      "Thaw the salmon in the fridge the night before.",
      "Preheat the oven to 200°C.",
      "Cut the potatoes into wedges, mix with half the oil and salt and bake for 15 minutes.",
      "Add the broccoli and the salmon, drizzle with the rest of the oil and lemon juice.",
      "Bake for another 12–15 minutes until the salmon is cooked through."
    ],
    diet: "pescatarian",
    allergens: ["fish"],
    halalStatus: "suitable",
    health: ["brain", "bones", "protein"],
    healthNote: "Salmon is one of the few foods with vitamin D and rich in omega-3 (DHA), important for brain and bones.",
    ecoTip: "Look for the MSC label for sustainable fishing.",
    mealPrepFriendly: false
  },

  // ---------- 8 ----------
  {
    id: "red-lentil-soup",
    name: "Red Lentil & Carrot Soup",
    emoji: "🥕",
    image: "images/lentil-soup.avif",
    description: "Warming winter soup. Make a big pot and freeze portions.",
    mealType: "main",
    servings: 4,
    preparationTime: 30,
    ingredients: [
      { id: "red-lentils", name: "Red lentils", quantity: 250, unit: "g" },
      { id: "carrots", name: "Carrots", quantity: 400, unit: "g" },
      { id: "potatoes", name: "Potatoes", quantity: 300, unit: "g" },
      { id: "onion", name: "Onion", quantity: 150, unit: "g" },
      { id: "garlic", name: "Garlic", quantity: 2, unit: "cloves" },
      { id: "lemon", name: "Lemon", quantity: 1, unit: "pcs" },
      { id: "olive-oil", name: "Olive oil", quantity: 15, unit: "ml" }
    ],
    pantryStaples: ["Vegetable stock (often contains celery)", "Ground cumin", "Salt"],
    instructions: [
      "Chop the onion, garlic, carrots and potatoes.",
      "Fry the onion and garlic in the oil, add 1 teaspoon cumin.",
      "Add the vegetables, lentils and 1.2 litres of vegetable stock.",
      "Simmer for 20 minutes until everything is soft.",
      "Blend the soup and add lemon juice and salt.",
      "Freeze extra portions in containers – they keep for 3 months."
    ],
    diet: "vegan",
    allergens: ["celery"],
    halalStatus: "suitable",
    health: ["brain", "protein", "fibre"],
    healthNote: "Lentils give iron and B vitamins, which help against tiredness while studying.",
    ecoTip: "Carrots and potatoes are in season in Germany all winter.",
    mealPrepFriendly: true
  },

  // ---------- 9 ----------
  {
    id: "spinach-feta-omelette",
    name: "Spinach & Feta Omelette",
    emoji: "🥚",
    image: "images/omelette.avif",
    description: "Super quick protein meal with whole-grain bread.",
    mealType: "main",
    servings: 2,
    preparationTime: 15,
    ingredients: [
      { id: "eggs", name: "Eggs", quantity: 5, unit: "pcs" },
      { id: "frozen-spinach", name: "Frozen spinach", quantity: 150, unit: "g" },
      { id: "feta", name: "Feta cheese", quantity: 100, unit: "g" },
      { id: "wholegrain-bread", name: "Whole-grain bread", quantity: 150, unit: "g" },
      { id: "olive-oil", name: "Olive oil", quantity: 10, unit: "ml" }
    ],
    pantryStaples: ["Salt", "Pepper"],
    instructions: [
      "Thaw the spinach in a pan and let the water evaporate.",
      "Whisk the eggs with salt and pepper.",
      "Add the oil and the eggs to the pan with the spinach.",
      "Crumble the feta on top and cook on low heat with a lid for 5 minutes.",
      "Serve with whole-grain bread."
    ],
    diet: "vegetarian",
    allergens: ["eggs", "milk", "gluten"],
    halalStatus: "check-labels",
    health: ["brain", "bones", "protein"],
    healthNote: "Feta gives calcium, eggs give vitamin D and choline – a great mix for bones and brain.",
    ecoTip: "Freeze the rest of the bread in slices and toast them when you need them.",
    mealPrepFriendly: false
  },

  // ---------- 10 ----------
  {
    id: "bean-veggie-chili",
    name: "Bean & Veggie Chili",
    emoji: "🌶️",
    image: "images/chili.avif",
    description: "Big-batch chili for meal prep. Keeps 3 days in the fridge.",
    mealType: "main",
    servings: 4,
    preparationTime: 40,
    ingredients: [
      { id: "kidney-beans", name: "Kidney beans", quantity: 2, unit: "can" },
      { id: "sweetcorn", name: "Sweetcorn", quantity: 1, unit: "can" },
      { id: "passata", name: "Passata", quantity: 500, unit: "g" },
      { id: "bell-pepper", name: "Bell peppers", quantity: 2, unit: "pcs" },
      { id: "onion", name: "Onion", quantity: 150, unit: "g" },
      { id: "garlic", name: "Garlic", quantity: 2, unit: "cloves" },
      { id: "rice", name: "Rice", quantity: 250, unit: "g" },
      { id: "olive-oil", name: "Olive oil", quantity: 15, unit: "ml" }
    ],
    pantryStaples: ["Chili powder", "Ground cumin", "Salt"],
    instructions: [
      "Chop the onion, garlic and peppers.",
      "Fry them in the oil for 5 minutes, add chili and cumin.",
      "Add the passata and the drained beans and sweetcorn.",
      "Simmer for 20–25 minutes, stirring now and then.",
      "Cook the rice and serve.",
      "Put the extra portions in containers for the next days."
    ],
    diet: "vegan",
    allergens: [],
    halalStatus: "suitable",
    health: ["protein", "fibre"],
    healthNote: "Beans are full of fibre and plant protein that keep you full for hours.",
    ecoTip: "A plant-based chili has a much smaller CO₂ footprint than one with minced meat.",
    mealPrepFriendly: true
  },

  // ---------- 11 ----------
  {
    id: "chicken-veggie-stir-fry",
    name: "Chicken & Veggie Stir-Fry",
    emoji: "🍗",
    image: "images/chicken-stir-fry.avif",
    description: "Juicy chicken with crunchy vegetables. Cook extra chicken for tomorrow's wraps!",
    mealType: "main",
    servings: 2,
    preparationTime: 25,
    ingredients: [
      { id: "chicken-breast", name: "Chicken breast (half is for tomorrow)", quantity: 400, unit: "g" },
      { id: "rice", name: "Rice", quantity: 150, unit: "g" },
      { id: "broccoli", name: "Broccoli", quantity: 250, unit: "g" },
      { id: "bell-pepper", name: "Bell pepper", quantity: 1, unit: "pcs" },
      { id: "carrots", name: "Carrots", quantity: 150, unit: "g" },
      { id: "garlic", name: "Garlic", quantity: 2, unit: "cloves" },
      { id: "soy-sauce", name: "Soy sauce", quantity: 30, unit: "ml" },
      { id: "olive-oil", name: "Olive oil", quantity: 15, unit: "ml" }
    ],
    pantryStaples: ["Ground ginger", "Pepper"],
    instructions: [
      "Start cooking the rice.",
      "Cut the chicken into strips and the vegetables into small pieces.",
      "Fry all of the chicken in the oil for 6–8 minutes until fully cooked (no pink inside).",
      "Take half of the chicken out, let it cool and refrigerate it in a closed container.",
      "Add the vegetables and garlic to the pan and fry for 5 minutes.",
      "Add soy sauce and a pinch of ginger, mix with the chicken and serve with the rice."
    ],
    diet: "meat",
    allergens: ["soy", "gluten"],
    halalStatus: "halal-meat-needed",
    health: ["brain", "bones", "protein"],
    healthNote: "Chicken is lean protein with vitamin B6 for your nerves; broccoli adds calcium.",
    ecoTip: "Chicken has a much smaller CO₂ footprint than beef. Cooking it once for two meals saves energy.",
    mealPrepFriendly: true,
    makesLeftovers: true,
    leftoverId: "cooked-chicken",
    nextDayRecipe: "chicken-yogurt-wraps"
  },

  // ---------- 12 ----------
  {
    id: "chicken-yogurt-wraps",
    name: "Chicken Wraps with Yogurt Sauce",
    emoji: "🌯",
    image: "images/chicken-wraps.avif",
    description: "Yesterday's chicken in fresh wraps – perfect lunch for uni.",
    mealType: "main",
    servings: 2,
    preparationTime: 10,
    ingredients: [
      { id: "cooked-chicken", name: "Cooked chicken from yesterday", quantity: 200, unit: "g", fromLeftovers: true },
      { id: "wholegrain-wraps", name: "Whole-grain wraps", quantity: 4, unit: "pcs" },
      { id: "yogurt", name: "Plain yogurt", quantity: 150, unit: "g" },
      { id: "cucumber", name: "Cucumber", quantity: 0.5, unit: "pcs" },
      { id: "carrots", name: "Carrots", quantity: 100, unit: "g" },
      { id: "garlic", name: "Garlic", quantity: 1, unit: "cloves" }
    ],
    pantryStaples: ["Salt", "Dried mint or dill"],
    instructions: [
      "Grate a little cucumber and the garlic into the yogurt, season with salt and mint.",
      "Cut the rest of the cucumber into sticks and grate the carrots.",
      "Slice the cold chicken (or warm it up until steaming hot).",
      "Spread the yogurt sauce on the wraps, add chicken and vegetables and roll them up."
    ],
    diet: "meat",
    allergens: ["gluten", "milk"],
    halalStatus: "halal-meat-needed",
    health: ["bones", "protein"],
    healthNote: "Yogurt gives calcium for your bones, chicken gives protein to keep you full.",
    ecoTip: "Uses up yesterday's chicken – no food waste.",
    mealPrepFriendly: false,
    usesLeftovers: true,
    leftoverId: "cooked-chicken"
  },

  // ---------- 13 ----------
  {
    id: "beef-lentil-bolognese",
    name: "Beef & Lentil Bolognese",
    emoji: "🍝",
    image: "images/bolognese.avif",
    description: "Classic bolognese – half beef, half lentils: cheaper, greener and just as tasty.",
    mealType: "main",
    servings: 4,
    preparationTime: 40,
    ingredients: [
      { id: "beef-mince", name: "Beef mince", quantity: 250, unit: "g" },
      { id: "red-lentils", name: "Red lentils", quantity: 120, unit: "g" },
      { id: "wholegrain-pasta", name: "Whole-grain pasta", quantity: 320, unit: "g" },
      { id: "passata", name: "Passata", quantity: 500, unit: "g" },
      { id: "carrots", name: "Carrots", quantity: 200, unit: "g" },
      { id: "onion", name: "Onion", quantity: 150, unit: "g" },
      { id: "garlic", name: "Garlic", quantity: 2, unit: "cloves" },
      { id: "olive-oil", name: "Olive oil", quantity: 15, unit: "ml" }
    ],
    pantryStaples: ["Dried oregano", "Salt", "Pepper"],
    instructions: [
      "Finely chop the onion, garlic and carrots.",
      "Fry the beef mince in the oil until brown and crumbly.",
      "Add the vegetables and fry for 5 minutes.",
      "Add the lentils, passata and 300 ml water.",
      "Simmer for 20 minutes, stirring now and then. Season with oregano, salt and pepper.",
      "Cook the pasta and serve. Freeze extra sauce in portions."
    ],
    diet: "meat",
    allergens: ["gluten"],
    halalStatus: "halal-meat-needed",
    health: ["brain", "protein", "fibre"],
    healthNote: "Beef gives iron, zinc and vitamin B12 for energy and concentration; lentils add fibre.",
    ecoTip: "Replacing half of the beef with lentils almost halves the CO₂ footprint of this dish.",
    mealPrepFriendly: true
  },

  // ---------- 14 ----------
  {
    id: "pork-cabbage-pan",
    name: "Pork & Cabbage Pan",
    emoji: "🥬",
    image: "images/pork-cabbage.webp",
    description: "Hearty winter pan with seasonal white cabbage and potatoes.",
    mealType: "main",
    servings: 2,
    preparationTime: 30,
    ingredients: [
      { id: "pork-strips", name: "Pork strips", quantity: 250, unit: "g" },
      { id: "white-cabbage", name: "White cabbage", quantity: 400, unit: "g" },
      { id: "potatoes", name: "Potatoes", quantity: 400, unit: "g" },
      { id: "onion", name: "Onion", quantity: 100, unit: "g" },
      { id: "olive-oil", name: "Olive oil", quantity: 15, unit: "ml" }
    ],
    pantryStaples: ["Caraway seeds", "Sweet paprika", "Salt", "Pepper"],
    instructions: [
      "Cut the potatoes into small cubes and boil them for 10 minutes.",
      "Cut the cabbage into thin strips and the onion into rings.",
      "Fry the pork in the oil until fully cooked, then take it out.",
      "Fry the onion and cabbage for 8–10 minutes until soft and slightly brown.",
      "Add the potatoes, pork, paprika and caraway and fry everything for 3 more minutes."
    ],
    diet: "meat",
    allergens: [],
    halalStatus: "not-halal",
    health: ["protein", "fibre"],
    healthNote: "Pork gives vitamin B1 for your nerves; cabbage is rich in vitamin C and fibre.",
    ecoTip: "White cabbage grows in Germany and keeps for weeks – cheap and low-waste.",
    mealPrepFriendly: true
  }
];


// =====================================================
// Leftover options for "What's left from yesterday?"
// cooked: food you cooked yesterday (matches leftoverId above)
// ingredients: things that often stay half-used in the fridge
//              (ids from prices.js)
// =====================================================

const leftoverOptions = {
  cooked: [
    { id: "tomato-lentil-sauce", name: "🍅 Tomato-lentil sauce" },
    { id: "cooked-rice", name: "🍚 Cooked rice" },
    { id: "cooked-chicken", name: "🍗 Cooked chicken" }
  ],
  ingredients: [
    "carrots", "broccoli", "bell-pepper", "spring-onions", "white-cabbage",
    "cucumber", "potatoes", "sweet-potato", "frozen-spinach", "apple",
    "lemon", "yogurt", "milk", "eggs", "feta", "coconut-milk", "passata",
    "chickpeas", "wholegrain-wraps", "wholegrain-bread"
  ]
};
