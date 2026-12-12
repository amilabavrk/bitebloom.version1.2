// =====================================================
// Tomorrow's Plate – one page for every recipe (recipe.html)
// The link decides which recipe is shown:
//   recipe.html?id=red-lentil-soup&servings=4
// Online recipes (id starts with "mealdb-") are loaded from
// TheMealDB with data/online-recipes.js.
// Uses createTag, dietLabels and healthLabels from script.js.
// =====================================================

const allergenNames = {
  gluten: "Cereals containing gluten", milk: "Milk", eggs: "Eggs",
  peanuts: "Peanuts", nuts: "Tree nuts", soy: "Soybeans", sesame: "Sesame",
  fish: "Fish", crustaceans: "Crustaceans", molluscs: "Molluscs",
  celery: "Celery", mustard: "Mustard", lupin: "Lupin",
  sulphites: "Sulphur dioxide / sulphites"
};

const content = document.getElementById("recipe-content");

// Read ?id=... and ?servings=... from the address bar
const params = new URLSearchParams(window.location.search);
const recipeId = params.get("id");
let recipe = getRecipeById(recipeId);

// Rounds scaled amounts so they look nice in a shopping list
function niceAmount(value, unit) {
  if (unit === "g" || unit === "ml") {
    return Math.max(5, Math.round(value / 5) * 5);
  }
  // cans, pieces, cloves, bunches: steps of ½
  return Math.max(0.5, Math.round(value * 2) / 2);
}

// Small helper: <h3> with text
function addHeading(parent, text) {
  const h3 = document.createElement("h3");
  h3.textContent = text;
  parent.appendChild(h3);
}

// Coloured info box (health, eco, leftovers)
function addInfoBox(parent, className, text, link) {
  const box = document.createElement("p");
  box.className = "info-box " + className;
  box.textContent = text;
  if (link) {
    box.appendChild(document.createTextNode(" "));
    box.appendChild(link);
  }
  parent.appendChild(box);
}

function recipeLink(otherRecipe) {
  const a = document.createElement("a");
  a.href = "recipe.html?id=" + encodeURIComponent(otherRecipe.id);
  a.textContent = otherRecipe.name + " →";
  return a;
}

// ---------- Shopping list with checkboxes ----------

function renderShoppingList(servings) {
  const listBox = document.getElementById("shopping-list");
  const progress = document.getElementById("shopping-progress");
  listBox.innerHTML = "";

  const factor = recipe.online ? 1 : servings / recipe.servings;

  recipe.ingredients.forEach(function(ingredient) {
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";

    const text = document.createElement("span");
    if (recipe.online) {
      // Online recipes: amount is plain text like "1 cup"
      text.textContent = (ingredient.measure ? ingredient.measure + " " : "") + ingredient.name;
    } else {
      const amount = niceAmount(ingredient.quantity * factor, ingredient.unit);
      text.textContent = amount + " " + ingredient.unit + " " + ingredient.name;
    }

    label.appendChild(checkbox);
    label.appendChild(text);

    if (ingredient.fromLeftovers) {
      label.classList.add("from-leftovers");
      label.appendChild(createTag("♻️ from yesterday", "tag-eco"));
    }

    listBox.appendChild(label);
  });

  // Count ticked ingredients
  const checkboxes = listBox.querySelectorAll("input[type='checkbox']");

  function updateProgress() {
    const checked = listBox.querySelectorAll("input:checked").length;
    progress.textContent =
      checked + " of " + checkboxes.length + " ingredients checked";
  }

  checkboxes.forEach(function(checkbox) {
    checkbox.addEventListener("change", updateProgress);
  });
  updateProgress();

  if (recipe.online) {
    document.getElementById("total-cost").textContent =
      "💶 No Tomorrow's Plate price yet – this is an online recipe.";
    return;
  }

  // Price for the chosen number of servings
  const costPerServing = calculateCostPerServing(recipe.id);
  document.getElementById("total-cost").textContent =
    "Estimated cost: ~" + formatEuro(costPerServing * servings) +
    " for " + servings + (servings === 1 ? " serving" : " servings") +
    " (" + formatEuro(costPerServing) + " per serving)";
}

// ---------- Build the page ----------

function renderRecipe() {
  content.innerHTML = "";
  document.title = recipe.name + " | Tomorrow's Plate";

  const title = document.createElement("h2");
  title.textContent = recipe.emoji + " " + recipe.name;
  content.appendChild(title);

  if (recipe.image) {
    const img = document.createElement("img");
    img.src = recipe.image;
    img.alt = recipe.name;
    img.className = "recipe-main-image";
    content.appendChild(img);
  }

  const description = document.createElement("p");
  description.textContent = recipe.description;
  content.appendChild(description);

  // Tags
  const tags = document.createElement("div");
  tags.className = "tags";
  if (recipe.online) {
    const approved = recipe.plateCheck && recipe.plateCheck.approved;
    tags.appendChild(createTag(approved ? "✅ Tomorrow's Plate approved" : "🌐 Online recipe", "tag-online"));
    if (recipe.preparationTime) {
      tags.appendChild(createTag("⏱ ~" + recipe.preparationTime + " min (estimate)"));
    }
    tags.appendChild(createTag(dietLabels[recipe.diet] + " (guessed)", "tag-diet"));
  } else {
    tags.appendChild(createTag("⏱ " + recipe.preparationTime + " min"));
    tags.appendChild(createTag(dietLabels[recipe.diet], "tag-diet"));
  }
  if (recipe.mealPrepFriendly) {
    tags.appendChild(createTag("📦 Meal prep"));
  }
  recipe.health.forEach(function(benefit) {
    tags.appendChild(createTag(healthLabels[benefit], "tag-health"));
  });
  content.appendChild(tags);

  // Calories & protein per serving
  // (own recipes: calculated, approved online recipes: rough estimate)
  const nutrition = typeof getNutrition === "function" ? getNutrition(recipe) : null;
  if (nutrition) {
    const approx = nutrition.estimate || !nutrition.complete ? "~" : "";
    const note = nutrition.estimate
      ? "Rough estimate: the online recipe gives amounts as text (like “1 cup”) and no number of " +
        "servings, so we guessed the weights and about " + nutrition.servings + " servings."
      : "Estimated from standard nutrition tables. Food you keep for tomorrow is not counted.";
    const box = document.createElement("div");
    box.className = "nutrition-box" + (nutrition.estimate ? " nutrition-estimate" : "");
    box.innerHTML =
      '<div class="nutrition-item"><span class="nutrition-number">' + approx + nutrition.kcal +
      '</span><span class="nutrition-label">🔥 kcal per serving</span></div>' +
      '<div class="nutrition-item"><span class="nutrition-number">' + approx + nutrition.protein +
      ' g</span><span class="nutrition-label">💪 protein per serving</span></div>' +
      '<p class="nutrition-note"></p>';
    box.querySelector(".nutrition-note").textContent = note;
    content.appendChild(box);
  }

  // Leftover connections (cook once, eat twice)
  if (recipe.usesLeftovers) {
    const source = recipes.find(function(r) {
      return r.makesLeftovers && r.leftoverId === recipe.leftoverId;
    });
    addInfoBox(content, "leftover-box",
      "♻️ This recipe uses leftovers from:",
      source ? recipeLink(source) : null);
  }
  if (recipe.makesLeftovers) {
    const next = getRecipeById(recipe.nextDayRecipe);
    addInfoBox(content, "leftover-box",
      "♻️ Cook once, eat twice! Tomorrow you can make:",
      next ? recipeLink(next) : null);
  }

  if (recipe.online) {
    const source = document.createElement("a");
    source.href = recipe.sourceUrl;
    source.target = "_blank";
    source.rel = "noopener";
    source.textContent = "Original recipe →";
    if (recipe.plateCheck && recipe.plateCheck.approved) {
      addInfoBox(content, "online-box",
        "✅ Tomorrow's Plate approved: " + recipe.plateCheck.highlights.join(" · ") +
        ". Recipe from TheMealDB, checked automatically by our Tomorrow's Plate rules.", source);
    } else {
      addInfoBox(content, "online-box",
        "🌐 This recipe comes from TheMealDB and does not meet all Tomorrow's Plate rules" +
        (recipe.plateCheck && recipe.plateCheck.failed.length
          ? " (" + recipe.plateCheck.failed.join(", ") + ")."
          : "."), source);
    }

    if (recipe.youtubeUrl) {
      const video = document.createElement("a");
      video.href = recipe.youtubeUrl;
      video.target = "_blank";
      video.rel = "noopener";
      video.textContent = "Watch the video →";
      addInfoBox(content, "online-box", "🎬 Prefer watching?", video);
    }
  } else {
    addInfoBox(content, "health-box", "💚 Why it's good for you: " + recipe.healthNote);
    addInfoBox(content, "eco-box", "🌍 Eco tip: " + recipe.ecoTip);
  }

  addMealPlanButton(content);

  // Servings selector (online recipes don't say how many people)
  const servingsLabel = document.createElement("label");
  servingsLabel.className = "servings-picker";
  servingsLabel.textContent = "Servings: ";
  const servingsSelect = document.createElement("select");
  [1, 2, 3, 4, 6].forEach(function(n) {
    const option = document.createElement("option");
    option.value = n;
    option.textContent = n;
    servingsSelect.appendChild(option);
  });
  servingsLabel.appendChild(servingsSelect);
  if (!recipe.online) {
    content.appendChild(servingsLabel);
  }

  const totalCost = document.createElement("p");
  totalCost.id = "total-cost";
  content.appendChild(totalCost);

  // Shopping list
  addHeading(content, "🛒 My Shopping List");
  const progress = document.createElement("p");
  progress.id = "shopping-progress";
  content.appendChild(progress);

  const listBox = document.createElement("div");
  listBox.className = "shopping-list";
  listBox.id = "shopping-list";
  content.appendChild(listBox);

  if (recipe.pantryStaples.length > 0) {
    const staples = document.createElement("p");
    staples.className = "pantry-staples";
    staples.textContent = "From your cupboard: " + recipe.pantryStaples.join(", ");
    content.appendChild(staples);
  }

  // Allergens & halal
  addHeading(content, "⚠️ Allergens");
  const allergenText = document.createElement("p");
  allergenText.textContent = recipe.allergens.length > 0
    ? "Contains: " + recipe.allergens.map(function(a) {
        return allergenNames[a];
      }).join(", ")
    : "None of the 14 main allergens (check your product labels).";
  if (recipe.online) {
    allergenText.textContent +=
      " ⚠️ Guessed from the ingredient list – always check the labels!";
  }
  content.appendChild(allergenText);

  const halalText = document.createElement("p");
  const halalMessages = {
    "suitable": "☪️ No meat, alcohol or gelatine – suitable for a halal diet.",
    "halal-meat-needed": "☪️ Halal if you buy halal-certified meat.",
    "check-labels": "☪️ Halal depends on the products – check the labels (e.g. rennet in cheese).",
        "not-halal": "🚫 Contains pork (or gelatine) – not halal.",
    "contains-alcohol": "🚫 Contains alcohol – not halal."
  };
  halalText.textContent = halalMessages[recipe.halalStatus];
  content.appendChild(halalText);

  // Instructions
  addHeading(content, "👩‍🍳 Let's cook!");
  const steps = document.createElement("ol");
  recipe.instructions.forEach(function(step) {
    const li = document.createElement("li");
    li.textContent = step;
    steps.appendChild(li);
  });
  content.appendChild(steps);

  // Start with the servings from the link, or the recipe's default
  const startServings = Number(params.get("servings")) || recipe.servings || 2;
  servingsSelect.value = String(startServings);
  if (servingsSelect.value === "") {
    servingsSelect.value = String(recipe.servings);
  }
  renderShoppingList(Number(servingsSelect.value));

  servingsSelect.addEventListener("change", function() {
    renderShoppingList(Number(servingsSelect.value));
  });
}

// ---------- "Add to my meal plan" button ----------

function addMealPlanButton(parent) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "add-to-plan";
  button.textContent = "📅 Add to my meal plan";

  const message = document.createElement("p");
  message.className = "plan-message";
  message.setAttribute("aria-live", "polite");

  button.addEventListener("click", function() {
    const plan = JSON.parse(localStorage.getItem("tomorrows-plate-meal-plan") || "[]");

    if (plan.length >= 7) {
      message.textContent = "Your plan already has 7 days. Remove a day first.";
      return;
    }

    // Online recipes are stored in the browser, so the plan works later too
    if (recipe.online) {
      saveOnlineRecipe(recipe);
    }

    plan.push(recipe.id);
    localStorage.setItem("tomorrows-plate-meal-plan", JSON.stringify(plan));

    message.textContent = "✅ Added as day " + plan.length + ". ";
    const link = document.createElement("a");
    link.href = "meal-plan.html";
    link.textContent = "Open my meal plan →";
    message.appendChild(link);
  });

  parent.appendChild(button);
  parent.appendChild(message);
}


// ---------- Start ----------

function showNotFound(text) {
  content.innerHTML = "";
  addHeading(content, text);
}

async function start() {
  if (recipe) {
    renderRecipe();
    return;
  }

  if (!isOnlineRecipeId(recipeId)) {
    showNotFound("Oops! We couldn't find this recipe. 🥲");
    return;
  }

  // Not saved yet -> load it from TheMealDB
  try {
    recipe = await getOnlineRecipeById(recipeId);
  } catch (error) {
    content.innerHTML = "";
    const message = document.createElement("p");
    message.className = "info-box online-error";
    message.textContent = ONLINE_ERROR_MESSAGE;
    content.appendChild(message);
    return;
  }

  if (!recipe) {
    showNotFound("Oops! This online recipe doesn't exist (anymore). 🥲");
    return;
  }

  saveOnlineRecipe(recipe);   // works offline next time
  renderRecipe();
}

start();
