// RecipeRecommendation.js
import React, { useState } from "react";
import "./index.css";

function RecipeRecommendation() {
  const [diet, setDiet] = useState("");
  const [time, setTime] = useState("");
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [favorites, setFavorites] = useState([]);

  const toggleFavorite = (recipe) => {
  if (favorites.find((fav) => fav.id === recipe.id)) {
    // Remove if already favorited
    setFavorites(favorites.filter((fav) => fav.id !== recipe.id));
  } else {
    // Add to favorites
    setFavorites([...favorites, recipe]);
  }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setRecipes([]);

    try {
      // 🌐 Direct call to Spoonacular API
<<<<<<< HEAD
      const url = `http://localhost:5000/api/recipes?addRecipeNutrition=true${
      diet ? `&diet=${encodeURIComponent(diet)}` : ""
      }${time ? `&maxReadyTime=${encodeURIComponent(time)}` : ""}`;

        // ⚡ Fetch directly
        const response = await fetch(url);
        if (!response.ok) throw new Error("Failed to fetch recipes from Spoonacular");

        const data = await response.json();
        console.log("API response:", data); // data is already an array
        setRecipes(data); // use data directly, not data.results

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    return (
=======
      const apiKey = "SPOONACULAR_KEY"; // ⬅️ Replace with your real key
      let url = `https://api.spoonacular.com/recipes/complexSearch?apiKey=${apiKey}&addRecipeNutrition=true`;

      if (diet) url += `&diet=${encodeURIComponent(diet)}`;
      if (time) url += `&maxReadyTime=${encodeURIComponent(time)}`;
      url += "&number=10"; // limit results

      // ⚡ Fetch directly
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch recipes from Spoonacular");

      const data = await response.json();
      console.log("Spoonacular API response:", data);
      setRecipes(data.results || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
>>>>>>> origin/feature/SCRUM-119-implement-favorites-api-endpoi
    <div className="recipe-feature">
      <h2>🔎 Recipe Recommendation</h2>

      <form onSubmit={handleSearch} className="recipe-form">
        <label htmlFor="diet">Diet:</label>
        <select id="diet" value={diet} onChange={(e) => setDiet(e.target.value)}>
          <option value="">Any</option>
          <option value="vegetarian">Vegetarian</option>
          <option value="vegan">Vegan</option>
          <option value="gluten free">Gluten-Free</option>
        </select>

        <label htmlFor="time">Max Prep Time:</label>
        <input
          type="number"
          id="time"
          placeholder="Minutes"
          value={time}
          onChange={(e) => setTime(e.target.value)}
        />

        <button type="submit">Search</button>
      </form>

      {loading && <p>⏳ Loading recipes...</p>}
      {error && <p style={{ color: "red" }}>⚠️ {error}</p>}
      {!loading && recipes.length === 0 && !error && <p>No recipes yet. Try searching!</p>}

      <div className="recipes-grid">
        {recipes.map((recipe) => {
          const link = recipe.sourceUrl || `https://spoonacular.com/recipes/${recipe.id}`;
          return (
            <div className="recipe-card" key={recipe.id}>
              <h3>{recipe.title}</h3>

              {recipe.image && <img src={recipe.image} alt={recipe.title} />}
              <p>⏱ {recipe.readyInMinutes ?? recipe.cookingMinutes ?? "N/A"} min</p>
              <p>🍴 Servings: {recipe.servings}</p>

              {recipe.nutrition?.nutrients?.length > 0 && (
                <div className="nutrition-info">
                  <p>🔥 Calories: {recipe.nutrition.nutrients.find(n => n.name === "Calories")?.amount} kcal</p>
                  <p>🥩 Protein: {recipe.nutrition.nutrients.find(n => n.name === "Protein")?.amount} g</p>
                  <p>🥔 Carbs: {recipe.nutrition.nutrients.find(n => n.name === "Carbohydrates")?.amount} g</p>
                  <p>🧈 Fat: {recipe.nutrition.nutrients.find(n => n.name === "Fat")?.amount} g</p>
                </div>
              )}
              <button
                onClick={() => toggleFavorite(recipe)}
                className="favorite-btn"
                style={{
                border: "none",
                background: "none",
                cursor: "pointer",
                fontSize: "22px",
              }}
              >
                {favorites.find((fav) => fav.id === recipe.id) ? "💖" : "🤍"}
              </button>

              <a href={link} target="_blank" rel="noopener noreferrer">
                View Recipe →
              </a>
            </div>
          );
        })}
      </div>
      <div className="favorites-section" style={{ marginTop: "40px" }}>
        <h2>My Favorite Recipes</h2>
        {favorites.length === 0 ? (
          <p>No favorites yet ❤️</p>
        ) : (
          <div className="favorites-grid">
            {favorites.map((fav) => (
              <div key={fav.id} className="favorite-card">
                <h4>{fav.title}</h4>
                {fav.image && (
                  <img
                    src={fav.image}
                    alt={fav.title}
                    style={{ width: "120px", borderRadius: "10px" }}
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default RecipeRecommendation;
