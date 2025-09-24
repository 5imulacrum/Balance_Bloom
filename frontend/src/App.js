import React from "react";
import "./index.css";


function App() {
  return (
    <div>
      <header>
        <h1>🍳 Balance Bloom – Recipe Finder</h1>
      </header>

      <main>
        {/* MAIN PART HERE */}
      </main>

      <section className="search-section">
        <h2>Find Recipes</h2>
        <form>
          <label htmlFor="diet">Diet:</label>
          <select id="diet">
            <option value="">Any</option>
            <option value="vegetarian">Vegetarian</option>
            <option value="vegan">Vegan</option>
            <option value="gluten-free">Gluten-Free</option>
          </select>

          <label htmlFor="time">Max Prep Time:</label>
          <input type="number" id="time" placeholder="Minutes" />

          <button type="submit">Search</button>
        </form>
      </section>

      <section className="results-section">
        <h2>Recipe Results</h2>
        <div className="recipes-grid">
          <div className="recipe-card">
            <h3>Avocado Toast</h3>
            <p>Calories: 200</p>
            <p>Prep Time: 10 min</p>
          </div>
          <div className="recipe-card">
            <h3>Veggie Stir Fry</h3>
            <p>Calories: 350</p>
            <p>Prep Time: 20 min</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default App;
