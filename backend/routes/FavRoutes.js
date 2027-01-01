
import express from "express";

import {
    getFavorites,
    addFavorite,
    removeFavorite
} from "../controllers/favoriteController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// All favorite routes require authentication
router.use(authMiddleware);

router.get("/", getFavorites);

router.post("/", addFavorite);

router.delete("/:recipeId", removeFavorite);

export default router;
