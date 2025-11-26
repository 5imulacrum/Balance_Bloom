import React, { useState, useEffect } from "react";
import "./index.css"; // Assuming this is your main CSS
import MealPlan from './components/MealPlan';


// Import Data
import { RecommendedRecipes } from "./data/constants";
import { add_recipe, delete_recipe } from "./components/DatabaseConnection";

// Import Components
import FoodPyramid from "./components/FoodPyramid";
import RecipeSearchForm from "./components/RecipeSearchForm";
import RecipeList from "./components/RecipeList";
import FavoritesList from "./components/FavoritesList";
import TipOfTheDay from "./components/TipOfTheDay";
import NavBar from "./components/NavBar"; 

function App() {
  // State for favorites (shared between lists)
  const [user, setUser] = useState(null); // <- new state for user
  const [favorites, setFavorites] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const [theme, setTheme] = useState("light");

    // Fetch user from Flask
  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch("/api/current-user", { credentials: "same-origin" });
        if (res.ok) {
          const data = await res.json();
          setUser(data); // either object or null
        }
      } catch (err) {
        console.error("Failed to fetch user:", err);
      }
    }
    fetchUser();
  }, []);

  useEffect(() => {
    async function fetchFavorites() {
      const res = await fetch("/api/recipe/get-favorites", { credentials: "same-origin" });
      if (res.ok) {
        const data = await res.json();
        setFavorites(data); // now your state is populated
      }
    }
    fetchFavorites();
}, []);

  // Favorite logic stays here, as it's shared state
  const toggleFavorite = (recipe) => {
    if (favorites.find((fav) => fav.id === recipe.id)) {
      delete_recipe(recipe);
      setFavorites(favorites.filter((fav) => fav.id !== recipe.id));
    } else {
      add_recipe(recipe);
      setFavorites([...favorites, recipe]);
    }
  };

  // Theme handling
 
// On mount, check saved theme or device preference
  useEffect(() => {
    const prefersDark = window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;

    const theme = prefersDark ? "dark" : "light";
    document.body.setAttribute("data-theme", theme);
  }, []);


  // Decide which list to show
  const showPopular = !hasSearched && recipes.length === 0;
  const showSearchResults = hasSearched && recipes.length > 0;

  const searchRecipes = async (diet, time, mealType,nutrient, cycle) => {
    setHasSearched(true);
    setLoading(true);
    setError("");
    setRecipes([]);

    try {
      // 🌐 Direct call to Spoonacular API
      const url = `/api/recipe?addRecipeNutrition=true`
        + (diet ? `&diet=${encodeURIComponent(diet)}` : "")
        + (time ? `&maxReadyTime=${encodeURIComponent(time)}` : "")
        + (mealType ? `&type=${encodeURIComponent(mealType)}` : "")
        + (nutrient ? `&nutrient=${encodeURIComponent(nutrient)}` : "")
        + (cycle ? `&cycle=${encodeURIComponent(cycle)}` : "");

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
    <>
     <NavBar/>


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

      {/* --- 7-Day Meal Plan --- */}
      <MealPlan recipes={showSearchResults ? recipes : RecommendedRecipes} />

      {/* --- Other Sections --- */}
      <FavoritesList favorites={favorites} onToggleFavorite={toggleFavorite} />
      <TipOfTheDay />
      <FoodPyramid />
    </div>
    </>
  );
}

export default App;
