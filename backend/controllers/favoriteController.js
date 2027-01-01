
import db from "../config/db.js";

// Get all favorites belonging to the logged-in user
export const getFavorites = (req, res) => {
    const userId = req.user.id;

    const query = `
        SELECT recipes.*
        FROM favorites
        JOIN recipes ON favorites.recipe_id = recipes.id
        WHERE favorites.user_id = ?
        ORDER BY favorites.created_at DESC
    `;

    db.query(query, [userId], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({
                message: "Could not retrieve favorites."
            });
        }

        res.status(200).json(result);
    });
};


// Add a recipe to the logged-in user's favorites
export const addFavorite = (req, res) => {
    const userId = req.user.id;
    const { recipeId } = req.body;

    if (!Number.isInteger(Number(recipeId)) || Number(recipeId) <= 0) {
        return res.status(400).json({
            message: "Invalid recipe ID."
        });
    }

    const query = `
        INSERT INTO favorites (user_id, recipe_id)
        VALUES (?, ?)
    `;

    db.query(query, [userId, recipeId], (err, result) => {
        if (err) {

            // The user already favorited this recipe
            if (err.code === "ER_DUP_ENTRY") {
                return res.status(409).json({
                    message: "This recipe is already in your favorites."
                });
            }

            // The recipe does not exist
            if (err.code === "ER_NO_REFERENCED_ROW_2") {
                return res.status(404).json({
                    message: "Recipe not found."
                });
            }

            console.log(err);
            return res.status(500).json({
                message: "Could not add recipe to favorites."
            });
        }

        res.status(201).json({
            message: "Recipe added to favorites!",
            favoriteId: result.insertId
        });
    });
};


// Remove a recipe from the logged-in user's favorites
export const removeFavorite = (req, res) => {
    const userId = req.user.id;
    const { recipeId } = req.params;

    if (!Number.isInteger(Number(recipeId)) || Number(recipeId) <= 0) {
        return res.status(400).json({
            message: "Invalid recipe ID."
        });
    }

    const query = `
        DELETE FROM favorites
        WHERE user_id = ? AND recipe_id = ?
    `;

    db.query(query, [userId, recipeId], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({
                message: "Could not remove favorite."
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Favorite not found."
            });
        }

        res.status(200).json({
            message: "Recipe removed from favorites!"
        });
    });
};
