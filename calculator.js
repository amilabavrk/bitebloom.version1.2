// =====================================================
// Tomorrow's Plate – calculator
// Small helper functions that the other scripts use.
// Needs prices.js and recipes.js to be loaded first.
// =====================================================

// Find one recipe by its id, e.g. getRecipeById("red-lentil-soup")
// Online recipes (data/online-recipes.js) are found too.
function getRecipeById(recipeId) {
  const ownRecipe = recipes.find(function(recipe) {
    return recipe.id === recipeId;
  });
  if (ownRecipe) {
    return ownRecipe;
  }
  if (typeof getSavedOnlineRecipe === "function") {
    return getSavedOnlineRecipe(recipeId);
  }
  return null;
}

// Does this ingredient have a complete price entry?
function hasPrice(ingredientId) {
  const price = ingredientPrices[ingredientId];
  return Boolean(
    price &&
    price.packageSize > 0 &&
    price.packagePrice !== null &&
    price.packagePrice !== undefined
  );
}

// Cost of exactly the amount you use (e.g. 200 g of a 500 g bag)
function calculateIngredientCost(ingredientId, quantity) {
  if (!hasPrice(ingredientId)) {
    return null;
  }
  const price = ingredientPrices[ingredientId];
  return (quantity / price.packageSize) * price.packagePrice;
}

// What the whole recipe costs, based on the amounts used.
// Leftovers from yesterday are free, so they are skipped.
function calculateRecipeCost(recipeId) {
  const recipe = getRecipeById(recipeId);
  // Online recipes have no Tomorrow's Plate prices
  if (!recipe || recipe.online) {
    return null;
  }

  let totalCost = 0;
  const missingPrices = [];

  recipe.ingredients.forEach(function(ingredient) {
    if (ingredient.fromLeftovers) {
      return;
    }
    const cost = calculateIngredientCost(ingredient.id, ingredient.quantity);
    if (cost === null) {
      missingPrices.push(ingredient.name);
    } else {
      totalCost += cost;
    }
  });

  return {
    recipe: recipe.name,
    knownCost: Number(totalCost.toFixed(2)),
    costPerServing: Number((totalCost / recipe.servings).toFixed(2)),
    missingPrices: missingPrices,
    complete: missingPrices.length === 0
  };
}

// Shortcut used by the cards and the filter
function calculateCostPerServing(recipeId) {
  const result = calculateRecipeCost(recipeId);
  return result ? result.costPerServing : null;
}

// Adds up the ingredients of several recipes (for the meal plan).
// Returns the combined amounts and what you pay at the till
// (whole packages, because you can't buy 160 g of pasta).
function calculateMealPlanShoppingCost(recipeIds) {
  const combinedIngredients = {};
  // Online recipes only have text amounts ("1 cup"), so they
  // are listed separately and can't be added up or priced.
  const onlineIngredients = {};

  recipeIds.forEach(function(recipeId) {
    const recipe = getRecipeById(recipeId);
    if (!recipe) {
      return;
    }

    recipe.ingredients.forEach(function(ingredient) {
      // Prepared leftovers are not supermarket products.
      if (ingredient.fromLeftovers) {
        return;
      }

      if (recipe.online) {
        if (!onlineIngredients[ingredient.id]) {
          onlineIngredients[ingredient.id] = { name: ingredient.name, amounts: [] };
        }
        onlineIngredients[ingredient.id].amounts.push(
          (ingredient.measure || "some") + " for " + recipe.name
        );
        return;
      }

      if (!combinedIngredients[ingredient.id]) {
        combinedIngredients[ingredient.id] = {
          name: ingredientPrices[ingredient.id]
            ? ingredientPrices[ingredient.id].name
            : ingredient.name,
          quantity: 0,
          unit: ingredient.unit
        };
      }

      combinedIngredients[ingredient.id].quantity += ingredient.quantity;
    });
  });

  let totalCost = 0;
  const missingPrices = [];

  Object.keys(combinedIngredients).forEach(function(id) {
    const ingredient = combinedIngredients[id];

    if (!hasPrice(id)) {
      missingPrices.push(ingredient.name);
      return;
    }

    const price = ingredientPrices[id];
    const packagesNeeded = Math.ceil(ingredient.quantity / price.packageSize);
    totalCost += packagesNeeded * price.packagePrice;
  });

  return {
    ingredients: combinedIngredients,
    onlineIngredients: onlineIngredients,
    knownShoppingCost: Number(totalCost.toFixed(2)),
    missingPrices: missingPrices,
    complete: missingPrices.length === 0
  };
}

// Formats a number as euro text: 2.5 -> "€2.50"
function formatEuro(amount) {
  return "€" + amount.toFixed(2);
}
