// RecipeRecommendation.js
import React, { useState } from "react";
import "./index.css";

function RecipeRecommendation() {
  const [diet, setDiet] = useState("");
  const [time, setTime] = useState("");
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // 🔑 API key is stored in environment variables (.env file)
  const API_KEY = process.env.REACT_APP_SPOONACULAR_KEY;

  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setRecipes([]);

    try {
      // Build Spoonacular API request URL
      let url = `https://api.spoonacular.com/recipes/complexSearch?number=6&addRecipeInformation=true&addRecipeNutrition=true&apiKey=${API_KEY}`;
      if (diet) url += `&diet=${encodeURIComponent(diet)}`;
      if (time) url += `&maxReadyTime=${encodeURIComponent(time)}`;
      

       // 📡 Connect to Spoonacular API
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Failed to fetch recipes. Check your API key or quota.");
      }

      const data = await response.json();
      console.log(data.results); // ✅ Debug: see what API returns
      setRecipes(data.results || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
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
              <p>⏱ {recipe.readyInMinutes} min</p>
              <p>🍴 Servings: {recipe.servings}</p>

              {recipe.nutrition?.nutrients?.length > 0 && (
                <div className="nutrition-info">
                  <p>🔥 Calories: {recipe.nutrition.nutrients.find(n => n.name === "Calories")?.amount} kcal</p>
                  <p>🥩 Protein: {recipe.nutrition.nutrients.find(n => n.name === "Protein")?.amount} g</p>
                  <p>🥔 Carbs: {recipe.nutrition.nutrients.find(n => n.name === "Carbohydrates")?.amount} g</p>
                  <p>🧈 Fat: {recipe.nutrition.nutrients.find(n => n.name === "Fat")?.amount} g</p>
                </div>
              )}

              <a href={link} target="_blank" rel="noopener noreferrer">
                View Recipe →
              </a>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default RecipeRecommendation;
