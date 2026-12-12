// =====================================================
// Tomorrow's Plate – homepage logic (index.html)
// 1. Student / busy person choice
// 2. Recipe cards (shared helper, also used for results)
// 3. "Find my meal" form: filters and sorts the recipes
// 4. "What's left from yesterday?": recipes that use up leftovers
// 5. Online recipes that meet the Tomorrow's Plate standard (TheMealDB)
// =====================================================


// ---------- Labels shown on the cards ----------

const dietLabels = {
  vegan: "🌱 Vegan",
  vegetarian: "🥕 Vegetarian",
  pescatarian: "🐟 Pescatarian",
  meat: "🍗 With meat"
};

const healthLabels = {
  brain: "🧠 Brain food",
  bones: "🦴 Strong bones",
  protein: "💪 Protein",
  fibre: "🌾 Fibre"
};


// ---------- 1. Student or busy person ----------

const userOptions = document.querySelectorAll(".user-option");
const userMessage = document.getElementById("user-message");
const USER_TYPE_KEY = "tomorrows-plate-user-type";

function getUserType() {
  // Also read the old key from the StudyBites version
  return localStorage.getItem(USER_TYPE_KEY) ||
         localStorage.getItem("studybites-user-type");
}

// celebrate = true when the person clicked (then the look changes
// with an animation, and students get confetti – see theme.js)
function selectUserType(type, celebrate) {
  // Save the choice in the browser
  localStorage.setItem(USER_TYPE_KEY, type);

  // Change the look of the whole page (theme.js)
  if (typeof applyTheme === "function") {
    applyTheme(type, celebrate);
  }

  // Highlight the selected button
  userOptions.forEach(function(button) {
    button.classList.toggle("selected", button.dataset.user === type);
  });

  // Display a personalized message
  if (type === "student") {
    userMessage.textContent =
      "🎉 Hey student! Tomorrow's Plate just got colourful. " +
      "We'll show you the cheapest balanced meals first.";
  } else {
    userMessage.textContent =
      "⏰ Calm mode on. We'll show you the quickest meals first, " +
      "so you save time and nerves.";
  }
}

if (userMessage) {
  userOptions.forEach(function(button) {
    button.addEventListener("click", function() {
      selectUserType(button.dataset.user, true);
    });
  });

  // Restore a previously saved choice
  const savedUserType = getUserType();
  if (savedUserType === "student" || savedUserType === "busy") {
    selectUserType(savedUserType, false);
  }
}


// ---------- 2. Recipe cards ----------

// Small coloured label, e.g. "⏱ 25 min"
function createTag(text, extraClass) {
  const tag = document.createElement("span");
  tag.className = "tag" + (extraClass ? " " + extraClass : "");
  tag.textContent = text;
  return tag;
}

// Builds one recipe card.
// servings (optional) is passed on to the recipe page.
// note (optional) is an extra highlighted line, e.g. "Uses your: carrots".
function createRecipeCard(recipe, servings, note) {
  const card = document.createElement("article");
  card.className = "recipe-card";

  // Picture: real photo if there is one, otherwise a big emoji
  if (recipe.image) {
    const img = document.createElement("img");
    img.src = recipe.image;
    img.alt = recipe.name;
    card.appendChild(img);
  } else {
    const emoji = document.createElement("div");
    emoji.className = "recipe-emoji";
    emoji.textContent = recipe.emoji;
    emoji.setAttribute("aria-hidden", "true");
    card.appendChild(emoji);
  }

  const info = document.createElement("div");
  info.className = "recipe-info";

  const title = document.createElement("h3");
  title.textContent = recipe.name;
  info.appendChild(title);

  const description = document.createElement("p");
  description.textContent = recipe.description;
  info.appendChild(description);

  // Tags
  const tags = document.createElement("div");
  tags.className = "tags";

  if (recipe.online) {
    if (recipe.plateCheck && recipe.plateCheck.approved) {
      tags.appendChild(createTag("✅ Tomorrow's Plate approved", "tag-online"));
    } else {
      tags.appendChild(createTag("🌐 Online recipe", "tag-online"));
    }
    tags.appendChild(createTag("⏱ ~" + recipe.preparationTime + " min"));
  } else {
    tags.appendChild(createTag("⏱ " + recipe.preparationTime + " min"));
  }

  const cost = calculateCostPerServing(recipe.id);
  if (cost !== null) {
    tags.appendChild(createTag("💶 ~" + formatEuro(cost) + " / serving"));
  }

  tags.appendChild(createTag(dietLabels[recipe.diet], "tag-diet"));

  if (recipe.mealType === "breakfast") {
    tags.appendChild(createTag("☀️ Breakfast"));
  }
  if (recipe.mealPrepFriendly) {
    tags.appendChild(createTag("📦 Meal prep"));
  }
  if (recipe.makesLeftovers) {
    tags.appendChild(createTag("♻️ Makes leftovers", "tag-eco"));
  }
  if (recipe.usesLeftovers) {
    tags.appendChild(createTag("♻️ Uses leftovers", "tag-eco"));
  }
  recipe.health.forEach(function(benefit) {
    tags.appendChild(createTag(healthLabels[benefit], "tag-health"));
  });

  info.appendChild(tags);

  // Calories & protein per serving (only for our own, checked recipes)
  if (typeof nutritionText === "function" && nutritionText(recipe)) {
    const nutrition = document.createElement("p");
    nutrition.className = "card-nutrition";
    const text = nutritionText(recipe);
    nutrition.textContent = text.indexOf("/ serving") === -1 ? text + " / serving" : text;
    info.appendChild(nutrition);
  }

  if (note) {
    const noteText = document.createElement("p");
    noteText.className = "card-note";
    noteText.textContent = note;
    info.appendChild(noteText);
  }

  // Link to the recipe page, e.g. recipe.html?id=red-lentil-soup&servings=2
  const link = document.createElement("a");
  link.className = "recipe-link";
  link.href = "recipe.html?id=" + encodeURIComponent(recipe.id) +
    (servings ? "&servings=" + servings : "");
  link.textContent = "View full recipe →";
  info.appendChild(link);

  card.appendChild(info);
  return card;
}

// Show all recipes in the "All Tomorrow's Plate recipes" section
const allRecipesBox = document.getElementById("all-recipes");

if (allRecipesBox) {
  recipes.forEach(function(recipe) {
    allRecipesBox.appendChild(createRecipeCard(recipe));
  });
}


// ---------- 3. "Find my meal" form ----------

// Which recipe diets fit the person's choice?
const allowedDiets = {
  none: ["vegan", "vegetarian", "pescatarian", "meat"],
  pescatarian: ["vegan", "vegetarian", "pescatarian"],
  vegetarian: ["vegan", "vegetarian"],
  vegan: ["vegan"]
};

function findMatchingRecipes(preferences) {
  const matches = recipes.filter(function(recipe) {

    const fitsTime = recipe.preparationTime <= preferences.cookingTime;

    const cost = calculateCostPerServing(recipe.id);
    const fitsBudget = cost !== null && cost <= preferences.budget;

    return fitsTime && fitsBudget && fitsDietAndAllergens(recipe, preferences);
  });

  // Busy people: fastest first. Students (and default): cheapest first.
  matches.sort(function(a, b) {
    if (preferences.userType === "busy") {
      return a.preparationTime - b.preparationTime;
    }
    return calculateCostPerServing(a.id) - calculateCostPerServing(b.id);
  });

  return matches;
}

// Read everything the person chose in the form
function readPreferences() {
  return {
    cookingTime: Number(document.getElementById("cooking-time").value),
    budget: Number(document.getElementById("meal-budget").value),
    servings: Number(document.getElementById("meal-servings").value),
    diet: document.getElementById("diet-type").value,
    halalOnly: document.getElementById("halal-only").checked,
    allergens: Array.from(
      document.querySelectorAll('input[name="allergen"]:checked')
    ).map(function(checkbox) {
      return checkbox.value;
    }),
    userType: getUserType()
  };
}

// Diet, halal and allergens – the "safety" filters
// (used by the form AND by the leftovers search)
function fitsDietAndAllergens(recipe, preferences) {
  const fitsDiet = allowedDiets[preferences.diet].includes(recipe.diet);

  // Halal: no pork, nothing that depends on unclear labels.
  // Chicken/beef recipes stay – the recipe page says "buy halal meat".
  const fitsHalal = !preferences.halalOnly ||
    recipe.halalStatus === "suitable" ||
    recipe.halalStatus === "halal-meat-needed";

  // true if none of the recipe's allergens was ticked
  const fitsAllergens = recipe.allergens.every(function(allergen) {
    return !preferences.allergens.includes(allergen);
  });

  return fitsDiet && fitsHalal && fitsAllergens;
}

const preferencesForm = document.getElementById("meal-preferences-form");

if (preferencesForm) {
  preferencesForm.addEventListener("submit", function(event) {
    // Stop the browser from reloading the page
    event.preventDefault();

    const preferences = readPreferences();

    const matches = findMatchingRecipes(preferences);

    // Show the results
    const resultBox = document.getElementById("recipe-recommendations");
    resultBox.innerHTML = "";

    const heading = document.createElement("h3");

    if (matches.length === 0) {
      heading.textContent = "😕 No recipe fits all your wishes yet.";
      resultBox.appendChild(heading);

      const tip = document.createElement("p");
      tip.textContent =
        "Try more time or a bigger budget – or remove one filter.";
      resultBox.appendChild(tip);
      addOnlineIdeas(resultBox, preferences);
      return;
    }

    heading.textContent = matches.length === 1
      ? "🌱 1 recipe fits you perfectly:"
      : "🌱 " + matches.length + " recipes fit you:";
    resultBox.appendChild(heading);

    const grid = document.createElement("div");
    grid.className = "recipe-grid";
    matches.forEach(function(recipe) {
      grid.appendChild(createRecipeCard(recipe, preferences.servings));
    });
    resultBox.appendChild(grid);

    // Extra ideas from the web that meet the Tomorrow's Plate standard
    addOnlineIdeas(resultBox, preferences);

    resultBox.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}


// ---------- 4. "What's left from yesterday?" ----------

const leftoverCookedBox = document.getElementById("leftover-cooked");
const leftoverIngredientsBox = document.getElementById("leftover-ingredients");

// One checkbox like: [x] 🍚 Cooked rice
function createLeftoverCheckbox(id, name) {
  const label = document.createElement("label");
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.name = "leftover";
  checkbox.value = id;
  label.appendChild(checkbox);
  label.appendChild(document.createTextNode(" " + name));
  return label;
}

// Score: how well does a recipe use up the ticked leftovers?
// Cooked food counts 3 points (it spoils fastest), ingredients 1 point.
function scoreLeftoverRecipe(recipe, selectedIds) {
  let score = 0;
  const usedNames = [];

  recipe.ingredients.forEach(function(ingredient) {
    if (selectedIds.includes(ingredient.id)) {
      score += ingredient.fromLeftovers ? 3 : 1;
      usedNames.push(ingredient.name.toLowerCase());
    }
  });

  return { recipe: recipe, score: score, usedNames: usedNames };
}

if (leftoverCookedBox && leftoverIngredientsBox) {

  // Create the checkboxes from leftoverOptions (data/recipes.js)
  leftoverOptions.cooked.forEach(function(option) {
    leftoverCookedBox.appendChild(
      createLeftoverCheckbox(option.id, option.name)
    );
  });

  leftoverOptions.ingredients.forEach(function(id) {
    leftoverIngredientsBox.appendChild(
      createLeftoverCheckbox(id, ingredientPrices[id].name)
    );
  });

  document.getElementById("find-leftover-recipes")
    .addEventListener("click", function() {

      const selectedIds = Array.from(
        document.querySelectorAll('input[name="leftover"]:checked')
      ).map(function(checkbox) {
        return checkbox.value;
      });

      const preferences = readPreferences();
      const resultBox = document.getElementById("leftover-recommendations");
      resultBox.innerHTML = "";

      const heading = document.createElement("h3");

      if (selectedIds.length === 0) {
        heading.textContent = "👆 Tick at least one leftover first.";
        resultBox.appendChild(heading);
        return;
      }

      // Score every recipe, keep the ones that use something,
      // respect diet/halal/allergens, best match first
      const results = recipes
        .filter(function(recipe) {
          return fitsDietAndAllergens(recipe, preferences);
        })
        .map(function(recipe) {
          return scoreLeftoverRecipe(recipe, selectedIds);
        })
        .filter(function(result) {
          return result.score > 0;
        })
        .sort(function(a, b) {
          return b.score - a.score;
        });

      if (results.length === 0) {
        heading.textContent =
          "😕 No recipe uses these leftovers yet. Try ticking something else.";
        resultBox.appendChild(heading);
        return;
      }

      heading.textContent = "♻️ Cook this today and waste nothing:";
      resultBox.appendChild(heading);

      const grid = document.createElement("div");
      grid.className = "recipe-grid";
      results.forEach(function(result) {
        grid.appendChild(createRecipeCard(
          result.recipe,
          preferences.servings,
          "♻️ Uses your: " + result.usedNames.join(", ")
        ));
      });
      resultBox.appendChild(grid);

      resultBox.scrollIntoView({ behavior: "smooth", block: "start" });
    });
}


// ---------- 5. Online recipes that meet the Tomorrow's Plate standard ----------
// data/online-recipes.js loads TheMealDB once, checks every recipe
// against the Tomorrow's Plate standard and keeps only the approved ones.
// They are shown in three places:
//   a) under "All Tomorrow's Plate recipes" (with "Show more")
//   b) after the "Find my meal" results
//   c) in the "More recipes online" search

const onlineForm = document.getElementById("online-search-form");
const onlineResults = document.getElementById("online-results");
const approvedBox = document.getElementById("online-approved");

// A list of recipe cards that shows 12 at a time + "Show more".
// The cards for the next 12 are only built when you click.
function showPagedRecipes(box, list, emptyText) {
  box.innerHTML = "";
  let shown = 0;

  if (list.length === 0) {
    const none = document.createElement("p");
    none.textContent = emptyText;
    box.appendChild(none);
    return;
  }

  const grid = document.createElement("div");
  grid.className = "recipe-grid";
  box.appendChild(grid);

  const more = document.createElement("button");
  more.type = "button";
  more.className = "show-more";

  function showNext() {
    list.slice(shown, shown + ONLINE_PAGE_SIZE).forEach(function(recipe) {
      grid.appendChild(createRecipeCard(recipe));
    });
    shown = Math.min(list.length, shown + ONLINE_PAGE_SIZE);

    const left = list.length - shown;
    if (left > 0) {
      more.textContent = "Show more (" + left + " left)";
      box.appendChild(more);
    } else {
      more.remove();
    }
  }

  more.addEventListener("click", showNext);
  showNext();
}

// Only the approved recipes that fit diet, halal and allergens
function fittingOnlineRecipes(list) {
  const preferences = readPreferences();
  return list.filter(function(recipe) {
    return fitsDietAndAllergens(recipe, preferences);
  });
}

function onlineErrorBox() {
  const message = document.createElement("p");
  message.className = "info-box online-error";
  message.textContent = ONLINE_ERROR_MESSAGE;
  return message;
}

// a) Under "All Tomorrow's Plate recipes"
if (approvedBox) {
  loadOnlineCatalog()
    .then(function(catalog) {
      const intro = document.getElementById("online-approved-intro");
      intro.textContent = catalog.approved + " of " + catalog.checked +
        " recipes from TheMealDB passed the Tomorrow's Plate check.";
      showPagedRecipes(approvedBox, approvedOnly(catalog.recipes), "No approved online recipes yet.");
    })
    .catch(function() {
      approvedBox.innerHTML = "";
      approvedBox.appendChild(onlineErrorBox());
    });
}

// b) After the "Find my meal" results (called by the form above)
async function addOnlineIdeas(resultBox, preferences) {
  try {
    const catalog = await loadOnlineCatalog();
    const ideas = fittingOnlineRecipes(approvedOnly(catalog.recipes)).filter(function(recipe) {
      return recipe.preparationTime <= preferences.cookingTime;
    });
    if (ideas.length === 0) {
      return;
    }

    const heading = document.createElement("h3");
    heading.textContent = "✅ More Tomorrow's Plate approved ideas from the web (no price yet):";
    resultBox.appendChild(heading);

    const box = document.createElement("div");
    resultBox.appendChild(box);
    showPagedRecipes(box, pickRandom(ideas, ideas.length), "");
  } catch (error) {
    // No internet: the own recipes are enough, no error needed here
  }
}

// c) "More recipes online" search
//    Searches ALL TheMealDB recipes – also the ones that did not pass
//    the Tomorrow's Plate check. Approved ones come first and keep their badge.
async function showOnlineSearch(findRecipes, headingText) {
  onlineResults.innerHTML = "";
  const loading = document.createElement("p");
  loading.textContent = "⏳ Checking recipes from TheMealDB…";
  onlineResults.appendChild(loading);

  let catalog;
  try {
    catalog = await loadOnlineCatalog();
  } catch (error) {
    onlineResults.innerHTML = "";
    onlineResults.appendChild(onlineErrorBox());
    return;
  }

  const found = findRecipes(catalog.recipes);
  const fitting = fittingOnlineRecipes(found);

  // Tomorrow's Plate approved recipes first, then the rest
  fitting.sort(function(a, b) {
    return Number(b.plateCheck.approved) - Number(a.plateCheck.approved);
  });
  const approvedCount = approvedOnly(fitting).length;
  const hidden = found.length - fitting.length;

  onlineResults.innerHTML = "";
  const heading = document.createElement("h3");
  heading.textContent = headingText + " – " + fitting.length +
    (fitting.length === 1 ? " recipe" : " recipes") +
    (fitting.length > 0 ? " (" + approvedCount + " ✅ Tomorrow's Plate approved)" : "");
  onlineResults.appendChild(heading);

  if (hidden > 0) {
    const hint = document.createElement("p");
    hint.className = "online-hint";
    hint.textContent = hidden + (hidden === 1 ? " recipe was" : " recipes were") +
      " hidden because of your diet, halal or allergen choices.";
    onlineResults.appendChild(hint);
  }

  const box = document.createElement("div");
  onlineResults.appendChild(box);
  showPagedRecipes(box, fitting,
    "😕 Nothing found. Try another word, e.g. \"curry\", \"chicken\" or \"lentils\".");
}

if (onlineForm && onlineResults) {
  // Search field: dish, ingredient, cuisine or category
  onlineForm.addEventListener("submit", function(event) {
    event.preventDefault();
    const query = document.getElementById("online-query").value.trim();
    if (!query) {
      return;
    }
    showOnlineSearch(function(list) {
      return searchCatalog(list, query);
    }, "🌐 \"" + query + "\"");
  });

  // Quick buttons: Vegetarian, Chicken, Pasta, ...
  document.querySelectorAll(".online-category").forEach(function(button) {
    button.addEventListener("click", function() {
      const category = button.dataset.category;
      showOnlineSearch(function(list) {
        return list.filter(function(recipe) { return recipe.category === category; });
      }, "🌐 " + button.textContent.trim());
    });
  });

  // "Surprise me": 6 random Tomorrow's Plate approved recipes
  document.getElementById("online-random").addEventListener("click", function() {
    showOnlineSearch(function(list) {
      return pickRandom(fittingOnlineRecipes(approvedOnly(list)), 6);
    }, "🎲 Surprise recipes");
  });
}
