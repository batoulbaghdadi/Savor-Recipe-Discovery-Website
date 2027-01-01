
import "../styles/RecipeCard.css";

import { useContext, useState } from "react";

import { SharedBox } from "../Context/SharedBox";

import { Link, useNavigate } from "react-router-dom";


function RecipeCard({ recipe }) {

  const {
    favorites,
    handleAddFavorite,
    handleDisplayRecipe,
    handleRemoveFavorite
  } = useContext(SharedBox);

  const navigate = useNavigate();

  const [saving, setSaving] = useState(false);

  // Check if this recipe is already favorited
  const isFav = favorites.some(
    (item) => item.id === recipe.id
  );


  // Add recipe to favorites
  const handleFavoriteClick = async () => {

    // Guests must log in first
    if (!localStorage.getItem("token")) {
      navigate("/account");
      return;
    }

    try {
      setSaving(true);

      await handleAddFavorite(recipe);

    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Could not add this recipe to favorites."
      );
    } finally {
      setSaving(false);
    }
  };


  // Remove recipe from favorites
  const handleRemoveClick = async () => {

    try {
      setSaving(true);

      await handleRemoveFavorite(recipe);

    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Could not remove this recipe from favorites."
      );
    } finally {
      setSaving(false);
    }
  };


  return (
    <div className="recipe-card">

     
<img
    src={recipe.image}
    alt={recipe.name}
    onError={(e) => {
        e.target.src = "/images/recipe-placeholder.png";
    }}
/>
      <div className="recipe-card-content">

        <h2>{recipe.name}</h2>

        <p>
          <strong>Prep:</strong> {recipe.prepTime} mins
        </p>

        <p>
          <strong>Cooking Time:</strong> {recipe.cookTime} mins
        </p>

        <p>
          <strong>Servings:</strong> {recipe.servings} persons
        </p>

        <p className="recipe-description">
          {recipe.description}
        </p>


        <div className="recipe-card-actions">

          <Link
            to="/RecipeDisplay"
            className="recipe-card-btn"
            onClick={() => handleDisplayRecipe(recipe)}
          >
            View Recipe
          </Link>


          {!isFav ? (

            <button
              className="recipe-card-btn favorite-action-btn"
              onClick={handleFavoriteClick}
              disabled={saving}
            >
              {saving ? "Saving..." : "Favorite"}
            </button>

          ) : (

            <button
              className="recipe-card-btn remove-favorite-btn"
              onClick={handleRemoveClick}
              disabled={saving}
            >
              {saving ? "Removing..." : "Remove from Favorites"}
            </button>

          )}

        </div>

      </div>

    </div>
  );
}

export default RecipeCard;
