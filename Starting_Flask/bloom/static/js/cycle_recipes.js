// static/js/cycle-recipes.js
document.addEventListener('DOMContentLoaded', function () {
    const buttons = document.querySelectorAll('.cycle-recipe-button');
    const displayArea = document.getElementById('cycle-recipes-display');

    buttons.forEach(button => {
        button.addEventListener('click', async function () {
            const phase = this.getAttribute('data-phase');
            displayArea.innerHTML = '<p>Loading recipes ☺️...</p>';

            try {
                const response = await fetch(`/api/recipe?cycle=${encodeURIComponent(phase)}&addRecipeNutrition=true`, {
                    credentials: 'same-origin'
                });

                if (!response.ok) throw new Error('Failed to fetch recipes');

                const data = await response.json();
                renderRecipes(data);
            } catch (error) {
                displayArea.innerHTML = `<p class="error">Error: ${error.message}</p>`;
            }
        });
    });
    
    function renderRecipes(recipes) {
        if (recipes.length === 0) {
            displayArea.innerHTML = '<p>No recipes found for this phase.</p>';
            return;
        }

        const recipeCards = recipes.map(recipe => {
            return `
                <div class="recipe-card">
                    <h3>${recipe.title}</h3>
                    <img src="${recipe.image}" alt="${recipe.title}" />
                    <p>Ready in ${recipe.readyInMinutes} minutes</p>
                    <p>Servings: ${recipe.servings}</p>
                    <p>Calories: ${recipe.nutrition.nutrients.find(n => n.name === 'Calories')?.amount || 'N/A'}</p>
                    <a href="${recipe.sourceUrl}" target="_blank">View Recipe</a>
                </div>
            `;
        }).join('');

        displayArea.innerHTML = `<div class="recipe-cards-container">${recipeCards}</div>`;
    }
}); 
