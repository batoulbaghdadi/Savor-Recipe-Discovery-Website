import db from "../config/db.js";

// Get all recipes
export const getRecipes = (req, res) => {
    const query = "SELECT * FROM recipes ORDER BY created_at DESC";

    db.query(query, (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({
                message: "Could not retrieve recipes."
            });
        }

        res.status(200).json(result);
    });
};


// Get one recipe by ID
export const getRecipeById = (req, res) => {
    const { id } = req.params;

    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
        return res.status(400).json({
            message: "Invalid recipe ID."
        });
    }

    const query = "SELECT * FROM recipes WHERE id = ?";

    db.query(query, [id], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({
                message: "Could not retrieve recipe."
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                message: "Recipe not found."
            });
        }

        res.status(200).json(result[0]);
    });
};


// Add a new recipe (Admin only)
export const addRecipe = (req, res) => {

    const {
        name,
        category,
        prep_time,
        cook_time,
        servings,
        difficulty,
        image_url,
        description,
        ingredients,
        instructions
    } = req.body;

    // Validate required fields
    if (
        !name?.trim() ||
        !category?.trim() ||
        prep_time === undefined ||
        cook_time === undefined ||
        servings === undefined ||
        !difficulty?.trim()
    ) {
        return res.status(400).json({
            message: "Please fill in all required recipe fields."
        });
    }

    const prepTime = Number(prep_time);
    const cookTime = Number(cook_time);
    const servingsCount = Number(servings);

    if (
        !Number.isFinite(prepTime) || prepTime < 0 ||
        !Number.isFinite(cookTime) || cookTime < 0 ||
        !Number.isInteger(servingsCount) || servingsCount <= 0
    ) {
        return res.status(400).json({
            message: "Please enter valid preparation time, cooking time, and servings."
        });
    }

    const totalTime = prepTime + cookTime;

    const query = `
        INSERT INTO recipes
        (
            name,
            category,
            prep_time,
            cook_time,
            total_time,
            servings,
            difficulty,
            image_url,
            description,
            ingredients,
            instructions
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
        query,
        [
            name.trim(),
            category.trim(),
            prepTime,
            cookTime,
            totalTime,
            servingsCount,
            difficulty.trim(),
            image_url?.trim() || "",
            description?.trim() || "",
            JSON.stringify(ingredients || []),
            JSON.stringify(instructions || [])
        ],
        (err, result) => {

            if (err) {
                console.log(err);
                return res.status(500).json({
                    message: "Could not add recipe."
                });
            }

            res.status(201).json({
                message: "Recipe added successfully!",
                recipeId: result.insertId
            });
        }
    );
};


// Delete a recipe
export const deleteRecipe = (req, res) => {
    const { id } = req.params;

    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
        return res.status(400).json({
            message: "Invalid recipe ID."
        });
    }

    // Check whether the recipe exists
    db.query(
        "SELECT id FROM recipes WHERE id = ?",
        [id],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Could not check recipe."
                });
            }

            if (result.length === 0) {
                return res.status(404).json({
                    message: "Recipe not found."
                });
            }

            // Start a transaction
            db.beginTransaction((err) => {
                if (err) {
                    return res.status(500).json({
                        message: "Could not start deletion."
                    });
                }

                // Remove favorites associated with this recipe first
                db.query(
                    "DELETE FROM favorites WHERE recipe_id = ?",
                    [id],
                    (err) => {
                        if (err) {
                            return db.rollback(() => {
                                res.status(500).json({
                                    message: "Could not delete recipe favorites."
                                });
                            });
                        }

                        // Delete the recipe
                        db.query(
                            "DELETE FROM recipes WHERE id = ?",
                            [id],
                            (err) => {
                                if (err) {
                                    return db.rollback(() => {
                                        res.status(500).json({
                                            message: "Could not delete recipe."
                                        });
                                    });
                                }

                                db.commit((err) => {
                                    if (err) {
                                        return db.rollback(() => {
                                            res.status(500).json({
                                                message: "Could not complete deletion."
                                            });
                                        });
                                    }

                                    res.status(200).json({
                                        message: "Recipe deleted successfully."
                                    });
                                });
                            }
                        );
                    }
                );
            });
        }
    );
};

// Update an existing recipe (Admin only)
export const updateRecipe = (req, res) => {

    const { id } = req.params;

    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
        return res.status(400).json({
            message: "Invalid recipe ID."
        });
    }

    const {
        name,
        category,
        prep_time,
        cook_time,
        servings,
        difficulty,
        image_url,
        description,
        ingredients,
        instructions
    } = req.body;

    if (
        !name?.trim() ||
        !category?.trim() ||
        prep_time === undefined ||
        cook_time === undefined ||
        servings === undefined ||
        !difficulty?.trim()
    ) {
        return res.status(400).json({
            message: "Please fill in all required recipe fields."
        });
    }

    const prepTime = Number(prep_time);
    const cookTime = Number(cook_time);
    const servingsCount = Number(servings);

    if (
        !Number.isFinite(prepTime) || prepTime < 0 ||
        !Number.isFinite(cookTime) || cookTime < 0 ||
        !Number.isInteger(servingsCount) || servingsCount <= 0
    ) {
        return res.status(400).json({
            message: "Please enter valid preparation time, cooking time, and servings."
        });
    }

    const checkQuery = "SELECT id FROM recipes WHERE id = ?";

    db.query(checkQuery, [id], (err, result) => {

        if (err) {
            console.log(err);
            return res.status(500).json({
                message: "Could not check recipe."
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                message: "Recipe not found."
            });
        }

        const totalTime = prepTime + cookTime;

        const updateQuery = `
            UPDATE recipes
            SET
                name = ?,
                category = ?,
                prep_time = ?,
                cook_time = ?,
                total_time = ?,
                servings = ?,
                difficulty = ?,
                image_url = ?,
                description = ?,
                ingredients = ?,
                instructions = ?
            WHERE id = ?
        `;

        db.query(
            updateQuery,
            [
                name.trim(),
                category.trim(),
                prepTime,
                cookTime,
                totalTime,
                servingsCount,
                difficulty.trim(),
                image_url?.trim() || "",
                description?.trim() || "",
                JSON.stringify(ingredients || []),
                JSON.stringify(instructions || []),
                id
            ],
            (err) => {

                if (err) {
                    console.log(err);
                    return res.status(500).json({
                        message: "Could not update recipe."
                    });
                }

                res.status(200).json({
                    message: "Recipe updated successfully!"
                });
            }
        );

    });
};