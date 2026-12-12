// =====================================================
// Tomorrow's Plate – meal plan (meal-plan.html)
// 1. Choose a recipe for each day (saved in the browser)
// 2. Warn if a day needs leftovers that no earlier day makes
// 3. Enter what you already have at home
// 4. Shopping list with packages and estimated price
// Online recipes (TheMealDB) can be in the plan too: they are
// saved in the browser by data/online-recipes.js.
// =====================================================

const PLAN_KEY = "tomorrows-plate-meal-plan";
const MAX_DAYS = 7;

const daysBox = document.getElementById("plan-days");
const ideasBox = document.getElementById("plan-ideas");
const warningsBox = document.getElementById("plan-warnings");
const addDayButton = document.getElementById("add-day");
const pantryInputs = document.getElementById("pantry-inputs");
const output = document.getElementById("meal-plan-output");

// The plan is simply a list of recipe ids: one per day
let planIds = loadPlan();
let mealPlan = null;


// ---------- Save & load ----------

function loadPlan() {
  const saved = JSON.parse(localStorage.getItem(PLAN_KEY) || "null");

  // Only keep ids that still exist in recipes.js
  const valid = Array.isArray(saved)
    ? saved.filter(function(id) { return getRecipeById(id); })
    : [];

  return valid.length > 0
    ? valid
    : ["tomato-lentil-pasta", "stuffed-sweet-potato"];
}

function savePlan() {
  localStorage.setItem(PLAN_KEY, JSON.stringify(planIds));
}


// ---------- 1. Days with a recipe dropdown ----------

function renderDays() {
  daysBox.innerHTML = "";

  planIds.forEach(function(recipeId, index) {
    const row = document.createElement("div");
    row.className = "plan-day";

    const label = document.createElement("label");
    label.textContent = "Day " + (index + 1);
    label.htmlFor = "day-" + index;

    // Dropdown with all recipes
    const select = document.createElement("select");
    select.id = "day-" + index;

    const ownGroup = document.createElement("optgroup");
    ownGroup.label = "🍽️ Our recipes";
    recipes.forEach(function(recipe) {
      const option = document.createElement("option");
      option.value = recipe.id;
      option.textContent = recipe.emoji + " " + recipe.name +
        " (" + recipe.servings + " servings)";
      ownGroup.appendChild(option);
    });
    select.appendChild(ownGroup);

    // Online recipes you opened or added before
    const savedOnline = loadSavedOnlineRecipes();
    if (savedOnline.length > 0) {
      const onlineGroup = document.createElement("optgroup");
      onlineGroup.label = "🌐 Your online recipes";
      savedOnline.forEach(function(recipe) {
        const option = document.createElement("option");
        option.value = recipe.id;
        option.textContent = recipe.emoji + " " + recipe.name + " (online)";
        onlineGroup.appendChild(option);
      });
      select.appendChild(onlineGroup);
    }

    select.value = recipeId;

    select.addEventListener("change", function() {
      planIds[index] = select.value;
      refreshPlan();
    });

    const link = document.createElement("a");
    link.href = "recipe.html?id=" + encodeURIComponent(recipeId);
    link.textContent = "Recipe →";

    row.appendChild(label);
    row.appendChild(select);
    row.appendChild(link);

    // Remove button (a plan needs at least one day)
    if (planIds.length > 1) {
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "remove-day";
      remove.textContent = "✕";
      remove.setAttribute("aria-label", "Remove day " + (index + 1));
      remove.addEventListener("click", function() {
        planIds.splice(index, 1);
        refreshPlan();
      });
      row.appendChild(remove);
    }

    daysBox.appendChild(row);
  });

  addDayButton.disabled = planIds.length >= MAX_DAYS;
}

// New day: if yesterday makes leftovers, suggest the matching recipe
addDayButton.addEventListener("click", function() {
  const lastRecipe = getRecipeById(planIds[planIds.length - 1]);

  let nextId = lastRecipe && lastRecipe.makesLeftovers
    ? lastRecipe.nextDayRecipe
    : null;

  if (!nextId) {
    // Otherwise the first recipe that is not in the plan yet
    const unused = recipes.find(function(recipe) {
      return !planIds.includes(recipe.id);
    });
    nextId = unused ? unused.id : recipes[0].id;
  }

  planIds.push(nextId);
  refreshPlan();
});


// ---------- Quick ideas: leftover pairs ----------

function renderIdeas() {
  recipes
    .filter(function(recipe) { return recipe.makesLeftovers; })
    .forEach(function(recipe) {
      const next = getRecipeById(recipe.nextDayRecipe);
      if (!next) {
        return;
      }

      const button = document.createElement("button");
      button.type = "button";
      button.className = "idea-button";
      button.textContent =
        recipe.emoji + " " + recipe.name + "  →  " + next.emoji + " " + next.name;

      button.addEventListener("click", function() {
        planIds = [recipe.id, next.id];
        refreshPlan();
      });

      ideasBox.appendChild(button);
    });
}


// ---------- Zero-waste week: 3 leftover pairs + 1 extra day ----------

// Mixes a list (so every click gives a new week)
function shuffle(list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function planZeroWasteWeek() {
  // All "cook once, eat twice" pairs from recipes.js and more-recipes.js
  const pairs = recipes
    .filter(function(recipe) {
      return recipe.makesLeftovers && getRecipeById(recipe.nextDayRecipe);
    })
    .map(function(recipe) {
      return [recipe.id, recipe.nextDayRecipe];
    });

  // 3 pairs = 6 days
  let week = [];
  shuffle(pairs).slice(0, 3).forEach(function(pair) {
    week = week.concat(pair);
  });

  // Day 7: a recipe that needs no leftovers and isn't in the plan yet
  const extra = shuffle(recipes).find(function(recipe) {
    return !recipe.usesLeftovers && !recipe.makesLeftovers && !week.includes(recipe.id);
  });
  if (extra && week.length < MAX_DAYS) {
    week.push(extra.id);
  }

  planIds = week;
  refreshPlan();
}

document.getElementById("zero-waste-week")
  .addEventListener("click", planZeroWasteWeek);


// ---------- 2. Leftover warnings ----------

function renderWarnings() {
  warningsBox.innerHTML = "";

  planIds.forEach(function(recipeId, index) {
    const recipe = getRecipeById(recipeId);
    if (!recipe.usesLeftovers) {
      return;
    }

    // Does any EARLIER day cook these leftovers?
    const madeBefore = planIds.slice(0, index).some(function(earlierId) {
      const earlier = getRecipeById(earlierId);
      return earlier.makesLeftovers && earlier.leftoverId === recipe.leftoverId;
    });

    if (!madeBefore) {
      const source = recipes.find(function(r) {
        return r.makesLeftovers && r.leftoverId === recipe.leftoverId;
      });

      const warning = document.createElement("p");
      warning.className = "info-box leftover-box";
      warning.textContent =
        "⚠️ Day " + (index + 1) + " (" + recipe.name + ") needs leftovers. " +
        "Plan " + (source ? source.name : "the matching recipe") +
        " the day before – or cook that part fresh.";
      warningsBox.appendChild(warning);
    }
  });
}


// ---------- 3. Pantry inputs ----------

function renderPantryInputs() {
  // Remember what the person already typed in
  const oldValues = {};
  pantryInputs.querySelectorAll("input").forEach(function(input) {
    oldValues[input.dataset.ingredientId] = input.value;
  });

  pantryInputs.innerHTML = "";

  Object.entries(mealPlan.ingredients).forEach(function([id, ingredient]) {
    const wrapper = document.createElement("div");
    wrapper.className = "pantry-item";

    const label = document.createElement("label");
    label.textContent = ingredient.name;
    label.htmlFor = "pantry-" + id;

    const input = document.createElement("input");
    input.type = "number";
    input.min = "0";
    input.id = "pantry-" + id;
    input.value = oldValues[id] || "0";
    input.dataset.ingredientId = id;

    const unit = document.createElement("span");
    unit.textContent = ingredient.unit;

    wrapper.appendChild(label);
    wrapper.appendChild(input);
    wrapper.appendChild(unit);
    pantryInputs.appendChild(wrapper);
  });
}


// ---------- 4. Shopping list ----------

function updateShoppingList() {
  output.innerHTML = "";

  const heading = document.createElement("h3");
  heading.textContent = "🛒 What you need to buy";
  output.appendChild(heading);

  const list = document.createElement("div");
  list.className = "shopping-list";

  let totalShoppingCost = 0;
  const missingPriceNames = [];

  pantryInputs.querySelectorAll("input").forEach(function(input) {
    const id = input.dataset.ingredientId;
    const ingredient = mealPlan.ingredients[id];

    const available = Math.max(0, Number(input.value) || 0);
    const missing = Math.max(0, ingredient.quantity - available);

    if (missing <= 0) {
      return;
    }

    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";

    const text = document.createElement("span");
    text.textContent = missing + " " + ingredient.unit + " " + ingredient.name;

    label.appendChild(checkbox);
    label.appendChild(text);

    // Whole packages: you can't buy 160 g of pasta
    if (hasPrice(id)) {
      const price = ingredientPrices[id];
      const packages = Math.ceil(missing / price.packageSize);
      const itemCost = packages * price.packagePrice;
      totalShoppingCost += itemCost;

      const details = document.createElement("small");
      details.className = "shopping-details";
      details.textContent =
        "Buy " + packages + " × " + price.packageSize + " " + price.unit +
        " — " + formatEuro(itemCost) + (price.estimated ? " (estimate)" : "");
      label.appendChild(details);
    } else {
      missingPriceNames.push(ingredient.name);
    }

    list.appendChild(label);
  });

  // Ingredients of online recipes: text amounts, no price
  Object.values(mealPlan.onlineIngredients).forEach(function(ingredient) {
    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";

    const text = document.createElement("span");
    text.textContent = "🌐 " + ingredient.name;

    const details = document.createElement("small");
    details.className = "shopping-details";
    details.textContent = ingredient.amounts.join(" · ") + " — no price yet";

    label.appendChild(checkbox);
    label.appendChild(text);
    label.appendChild(details);
    list.appendChild(label);
  });

  if (list.children.length === 0) {
    const message = document.createElement("p");
    message.textContent = "You already have everything you need! 🎉";
    output.appendChild(message);
  } else {
    output.appendChild(list);
  }

  const costSummary = document.createElement("div");
  costSummary.className = "shopping-summary";

  const total = document.createElement("h3");
  total.textContent =
    "Estimated shopping subtotal: " + formatEuro(totalShoppingCost);
  costSummary.appendChild(total);

  const note = document.createElement("p");
  note.textContent =
    "Leftovers from earlier days are not on the list. " +
    "Spices and salt are not included.";
  costSummary.appendChild(note);

  if (Object.keys(mealPlan.onlineIngredients).length > 0) {
    const onlineNote = document.createElement("p");
    onlineNote.textContent =
      "🌐 Ingredients from online recipes (marked 🌐) have no Tomorrow's Plate prices " +
      "and are not in the subtotal. Check your cupboard before you buy them.";
    costSummary.appendChild(onlineNote);
  }

  if (missingPriceNames.length > 0) {
    const warning = document.createElement("p");
    warning.textContent =
      "Prices still missing for: " + missingPriceNames.join(", ") +
      ". This is not the final checkout total.";
    costSummary.appendChild(warning);
  }

  output.appendChild(costSummary);
}


// ---------- Everything together ----------

function refreshPlan() {
  savePlan();
  mealPlan = calculateMealPlanShoppingCost(planIds);
  renderDays();
  renderWarnings();
  renderPantryInputs();
  updateShoppingList();
}

document.getElementById("update-shopping-list")
  .addEventListener("click", updateShoppingList);

renderIdeas();
refreshPlan();
