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
  const [hasSearched, setHasSearched] = useState(false);

// Sample UI recipes for demonstration
  const RecommendedRecipes = [
    {
      id: "rec1",
      title: "Mac and Cheese",
      image: "https://tastesbetterfromscratch.com/wp-content/uploads/2014/07/Mac-and-Cheese-7-300x300.jpg",
      readyInMinutes: 30,
      servings: 5,
      link: "https://tastesbetterfromscratch.com/homemade-mac-and-cheese/"
    },
    {
      id: "rec2", 
      title: "Nepali Momo",
      image: "https://food.fnr.sndimg.com/content/dam/images/food/fullset/2018/1/10/0/DV2802_Nepali-Momo_s4x3.jpg.rend.hgtvcom.826.620.suffix/1515644556794.webp",
      readyInMinutes: 160,
      servings: 4,
      link: "https://www.foodnetwork.com/recipes/nepali-momo-recipe-2119882"
    },
    {
      id: "rec3",
      title: "Chocoflan",
      image: "https://food.fnr.sndimg.com/content/dam/images/food/fullset/2011/4/12/1/VM0106_Chocoflan_s4x3.jpg.rend.hgtvcom.1280.720.suffix/1485536949757.webp",
      readyInMinutes: 140,
      servings: 10,
      link: "https://www.foodnetwork.com/recipes/chocoflan-recipe-1915012"
    },
    {
      id: "rec4",
      title: "Green Bean Casserole",
      image: "https://www.allrecipes.com/thmb/pC3thVCdrMNhpvOKZhDrRWwPfhk=/750x0/filters:no_upscale():max_bytes(150000):strip_icc():format(webp)/ALR-13660-green-bean-casserole-i-VAT-4x3-c6fafe7e10c1430e9965a40e814b8840.jpg",
      readyInMinutes: 33,
      servings: 6,
      link: "https://www.allrecipes.com/recipe/13660/green-bean-casserole-i/"
    },
    {
      id: "rec5",
      title: "Strawberry Horchata",
      image: "https://www.mamalatinatips.com/wp-content/uploads/2017/07/strawberry-horchata-mamalatinatips-v2.jpg.webp",
      readyInMinutes: 15,
      servings: 10,
      link: "https://www.mamalatinatips.com/strawberry-horchata-recipe.html"
    },
    {
      id: "rec6",
      title: "Cheese Burgers",
      image: "https://www.recipetineats.com/tachyon/2022/08/Stack-of-cheeseburgers.jpg?resize=900%2C1125&zoom=0.72",
      readyInMinutes: 20,
      servings: 4,
      link: "https://www.recipetineats.com/cheeseburger-recipe/"
    }
  ];

// Sample UI recipes for demonstration
  const RecommendedRecipes = [
    {
      id: "rec1",
      title: "Mac and Cheese",
      image: "https://tastesbetterfromscratch.com/wp-content/uploads/2014/07/Mac-and-Cheese-7-300x300.jpg",
      readyInMinutes: 30,
      servings: 5,
      link: "https://tastesbetterfromscratch.com/homemade-mac-and-cheese/"
    },
    {
      id: "rec2", 
      title: "Nepali Momo",
      image: "https://food.fnr.sndimg.com/content/dam/images/food/fullset/2018/1/10/0/DV2802_Nepali-Momo_s4x3.jpg.rend.hgtvcom.826.620.suffix/1515644556794.webp",
      readyInMinutes: 160,
      servings: 4,
      link: "https://www.foodnetwork.com/recipes/nepali-momo-recipe-2119882"
    },
    {
      id: "rec3",
      title: "Chocoflan",
      image: "https://food.fnr.sndimg.com/content/dam/images/food/fullset/2011/4/12/1/VM0106_Chocoflan_s4x3.jpg.rend.hgtvcom.1280.720.suffix/1485536949757.webp",
      readyInMinutes: 140,
      servings: 10,
      link: "https://www.foodnetwork.com/recipes/chocoflan-recipe-1915012"
    },
    {
      id: "rec4",
      title: "Green Bean Casserole",
      image: "https://www.allrecipes.com/thmb/pC3thVCdrMNhpvOKZhDrRWwPfhk=/750x0/filters:no_upscale():max_bytes(150000):strip_icc():format(webp)/ALR-13660-green-bean-casserole-i-VAT-4x3-c6fafe7e10c1430e9965a40e814b8840.jpg",
      readyInMinutes: 33,
      servings: 6,
      link: "https://www.allrecipes.com/recipe/13660/green-bean-casserole-i/"
    },
    {
      id: "rec5",
      title: "Strawberry Horchata",
      image: "https://www.mamalatinatips.com/wp-content/uploads/2017/07/strawberry-horchata-mamalatinatips-v2.jpg.webp",
      readyInMinutes: 15,
      servings: 10,
      link: "https://www.mamalatinatips.com/strawberry-horchata-recipe.html"
    },
    {
      id: "rec6",
      title: "Cheese Burgers",
      image: "https://www.recipetineats.com/tachyon/2022/08/Stack-of-cheeseburgers.jpg?resize=900%2C1125&zoom=0.72",
      readyInMinutes: 20,
      servings: 4,
      link: "https://www.recipetineats.com/cheeseburger-recipe/"
    }
  ];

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
    setHasSearched(true);
    setLoading(true);
    setError("");
    setRecipes([]);

    try {
      // 🌐 Direct call to Spoonacular API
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
      
{!hasSearched && recipes.length === 0 && (
  <>
      <h2>⭐ Popular & Recommended Recipes</h2>
      <div className="recipes-grid">
        {RecommendedRecipes.map((recipe) => (
          <div className="recipe-card" key={recipe.id}>
            <h3>{recipe.title}</h3>
            {recipe.image && <img src={recipe.image} alt={recipe.title} />}
            <p>⏱ {recipe.readyInMinutes} min</p>
            <p>🍴 Servings: {recipe.servings}</p>
            <button
              onClick={() => toggleFavorite(recipe)}
              className={`favorite-btn ${favorites.find((fav) => fav.id === recipe.id) ? "active" : ""}`}
            >
              {favorites.find((fav) => fav.id === recipe.id) ? "💖" : "🤍"}
            </button>
            <a href={recipe.link} target="_blank" rel="noopener noreferrer">
              View Recipe →
            </a>
          </div>
       ))}
      </div>
  </>
)}


      <h2>⭐ Popular & Recommended Recipes</h2>
      <div className="recipes-grid">
        {RecommendedRecipes.map((recipe) => (
          <div className="recipe-card" key={recipe.id}>
            <h3>{recipe.title}</h3>
            {recipe.image && <img src={recipe.image} alt={recipe.title} />}
            <p>⏱ {recipe.readyInMinutes} min</p>
            <p>🍴 Servings: {recipe.servings}</p>
            <button
              onClick={() => toggleFavorite(recipe)}
              className={`favorite-btn ${favorites.find((fav) => fav.id === recipe.id) ? "active" : ""}`}
            >
              {favorites.find((fav) => fav.id === recipe.id) ? "💖" : "🤍"}
            </button>
            <a href={recipe.link} target="_blank" rel="noopener noreferrer">
              View Recipe →
            </a>
          </div>
       ))}
      </div>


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
