import React, { useState, useEffect } from "react";
import "./index.css"; // Assuming this is your main CSS

// Import Data
import { RecommendedRecipes } from "./data/constants";
import { captureFavorites } from "./components/DatabaseConnection";

// Import Components
import FoodPyramid from "./components/FoodPyramid";
import RecipeSearchForm from "./components/RecipeSearchForm";
import RecipeList from "./components/RecipeList";
import FavoritesList from "./components/FavoritesList";
import TipOfTheDay from "./components/TipOfTheDay";

function App() {
  // State for favorites (shared between lists)
  const [favorites, setFavorites] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  // Favorite logic stays here, as it's shared state
  const toggleFavorite = (recipe) => {
    if (favorites.find((fav) => fav.id === recipe.id)) {
      setFavorites(favorites.filter((fav) => fav.id !== recipe.id));
    } else {
      setFavorites([...favorites, recipe]);
    }
  };

  useEffect(() => {
    console.log("🔥 favorites changed:", favorites);
    captureFavorites(favorites, { pretty: true }); // optional
  }, [favorites]);
  
  // Decide which list to show
  const showPopular = !hasSearched && recipes.length === 0;
  const showSearchResults = hasSearched && recipes.length > 0;

  const searchRecipes = async (diet, time, mealType) => {
    setHasSearched(true);
    setLoading(true);
    setError("");
    setRecipes([]);

    try {
      // 🌐 Direct call to Spoonacular API
      const url = `/api/recipe?addRecipeNutrition=true${diet ? `&diet=${encodeURIComponent(diet)}` : ""}${time ? `&maxReadyTime=${encodeURIComponent(time)}` : ""}${mealType ? `&type=${encodeURIComponent(mealType)}` : ""
      }`;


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
    <div className="recipe-feature">
      <h2>🔎 Recipe Recommendation</h2>
      
      <RecipeSearchForm onSearch={searchRecipes} />

      {/* --- Loading & Error States --- */}
      {loading && <p>⏳ Loading recipes...</p>}
      {error && <p style={{ color: "red" }}>⚠️ {error}</p>}
      {hasSearched && !loading && recipes.length === 0 && !error && (
        <p>No recipes found. Try adjusting your filters!</p>
      )}

      {/* --- Recipe Lists --- */}
      {showPopular && (
        <RecipeList
          title="⭐ Popular & Recommended Recipes"
          recipes={RecommendedRecipes}
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
        />
      )}
      
      {showSearchResults && (
         <RecipeList
          title="Search Results"
          recipes={recipes}
          favorites={favorites}
          onToggleFavorite={toggleFavorite}
        />
      )}

      {/* --- Other Sections --- */}
      <FavoritesList favorites={favorites} />
      <TipOfTheDay />
      <FoodPyramid />
    </div>
  );
}

export default App;
