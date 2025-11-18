import React, { useState } from "react";

function RecipeSearchForm({ onSearch }) {
  const [diet, setDiet] = useState("");
  const [time, setTime] = useState("");
  const [mealType, setmealType] =useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(diet, time, mealType);
  };

  return (
    <form onSubmit={handleSubmit} className="recipe-form">
      <label htmlFor="diet">Diet:</label>
      <select id="diet" value={diet} onChange={(e) => setDiet(e.target.value)}>
        <option value="">Any</option>
        <option value="vegetarian">Vegetarian</option>
        <option value="vegan">Vegan</option>
        <option value="gluten free">Gluten-Free</option>
      </select>

      <label htmlFor="mealType">Meal Type:</label>
      <select
        id="mealType"
        value={mealType}
        onChange={(e) => setmealType(e.target.value)}
      >
        <option value="">Any</option>
        <option value="breakfast">Breakfast</option>
        <option value="lunch">Lunch</option>
        <option value="dinner">Dinner</option>
        <option value="snack">Snacks</option>
        <option value="drink">Drinks</option>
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
  );
}

export default RecipeSearchForm;