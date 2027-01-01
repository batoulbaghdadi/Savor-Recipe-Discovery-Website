
import { useState, useContext } from "react";
import { SharedBox } from "../Context/SharedBox";
import RecipeCard from "./RecipeCards";
import "../styles/RecipeDetails.css";

function RecipeDetails() {

  const { recipes, loading, error } = useContext(SharedBox);

  const [search, setSearch] = useState("");

  const filteredRecipes = recipes.filter((recipe) =>
    recipe.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return <p>Loading recipes...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="recipes-page-container">

      <div className="search-section">
        <span className="search-badge">Explore</span>

        <h1>Discover Recipes</h1>

        <div className="search-input-wrapper">
          <input
            type="text"
            className="recipe-search-input"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search for a recipe..."
          />
        </div>
      </div>

      <div className="recipe-details-container">

        {filteredRecipes.length > 0 ? (
          filteredRecipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
            />
          ))
        ) : (
          <p className="no-recipes-found">
            No recipes found matching your search.
          </p>
        )}

      </div>

    </div>
  );
}

export default RecipeDetails;
