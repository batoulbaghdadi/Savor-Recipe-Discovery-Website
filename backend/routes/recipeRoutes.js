import express from "express";

import {
    getRecipes,
    getRecipeById,
    addRecipe,
    updateRecipe,
    deleteRecipe
} from "../controllers/recipeController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getRecipes);
router.get("/:id", getRecipeById);
router.delete("/:id", authMiddleware, adminMiddleware, deleteRecipe);
// Admin-only routes
router.post("/", authMiddleware, adminMiddleware, addRecipe);
router.put("/:id", authMiddleware, adminMiddleware, updateRecipe);

export default router;