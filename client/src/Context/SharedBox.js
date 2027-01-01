
import React, {
  createContext,
  useState,
  useEffect
} from "react";

import axios from "axios";

export const SharedBox = createContext();

const API_URL = "https://savor-recipe-discovery-website.onrender.com";

function SharedBoxProvider({ children }) {

  const [recipes, setRecipes] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [display, setDisplay] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  
  const formatRecipe = (recipe) => ({
    ...recipe,
    prepTime: recipe.prep_time,
    cookTime: recipe.cook_time,
    totalTime: recipe.total_time,
    image: recipe.image_url,

    ingredients:
      typeof recipe.ingredients === "string"
        ? JSON.parse(recipe.ingredients)
        : recipe.ingredients,

    instructions:
      typeof recipe.instructions === "string"
        ? JSON.parse(recipe.instructions)
        : recipe.instructions
  });


  // Fetch all recipes
  useEffect(() => {

    fetch(`${API_URL}/api/recipes`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch recipes");
        }

        return response.json();
      })
      .then((data) => {
        setRecipes(data.map(formatRecipe));
        setLoading(false);
      })
      .catch((err) => {
        console.error("Recipe fetching error:", err);
        setError("Could not load recipes. Please try again.");
        setLoading(false);
      });

  }, []);


 
  useEffect(() => {

    const loadFavorites = async () => {

      const token = localStorage.getItem("token");

      if (!token) {
        setFavorites([]);
        return;
      }

     
      setFavorites([]);

      try {

        const response = await axios.get(
          `${API_URL}/api/favorites`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setFavorites(response.data.map(formatRecipe));

      } catch (err) {
        console.error("Favorites loading error:", err);
        setFavorites([]);
      }
    };

    // Load favorites when the provider first mounts
    loadFavorites();

    // Reload favorites after login or signup
    window.addEventListener("authChanged", loadFavorites);

    return () => {
      window.removeEventListener("authChanged", loadFavorites);
    };

  }, []);


  // Add a favorite to the database
  const handleAddFavorite = async (recipe) => {

    const token = localStorage.getItem("token");

    if (!token) {
      return false;
    }

    const response = await axios.post(
      `${API_URL}/api/favorites`,
      {
        recipeId: recipe.id
      },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    setFavorites((previous) => {

      if (previous.some((item) => item.id === recipe.id)) {
        return previous;
      }

      return [...previous, recipe];
    });

    return true;
  };


  // Remove a favorite from the database
  const handleRemoveFavorite = async (recipe) => {

    const token = localStorage.getItem("token");

    if (!token) {
      setFavorites([]);
      return false;
    }

    await axios.delete(
      `${API_URL}/api/favorites/${recipe.id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    setFavorites((previous) =>
      previous.filter((item) => item.id !== recipe.id)
    );

    return true;
  };


  // Display selected recipe
  const handleDisplayRecipe = (recipe) => {
    setDisplay(recipe);
  };


  return (
    <SharedBox.Provider
      value={{
        recipes,
        favorites,
        display,
        loading,
        error,
        handleAddFavorite,
        handleDisplayRecipe,
        handleRemoveFavorite
      }}
    >
      {children}
    </SharedBox.Provider>
  );
}

export default SharedBoxProvider;


