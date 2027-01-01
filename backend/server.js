
import express from "express";
import cors from "cors";
import db from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import "dotenv/config";
import authMiddleware from "./middleware/authMiddleware.js";
import adminMiddleware from "./middleware/adminMiddleware.js";
import recipeRoutes from "./routes/recipeRoutes.js";
import favoriteRoutes from "./routes/FavRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/recipes", recipeRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/contact", contactRoutes);
app.get("/", (req, res) => {
    res.send("Savor Backend is running!");
});

app.get("/test-db", (req, res) => {
    db.query("SELECT 1", (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).json({
                message: "Database connection failed"
            });
        }

        res.json({
            message: "Database connected successfully!",
            result
        });
    });
});

app.get(
    "/api/admin/dashboard",
    authMiddleware,
    adminMiddleware,
    (req, res) => {
        res.json({
            message: "Welcome to the Admin Dashboard!"
        });
    }
);

app.get("/api/auth/profile", authMiddleware, (req, res) => {
    res.status(200).json({
        message: "You are authenticated!",
        user: req.user
    });
});
const PORT = process.env.PORT || 5000;;

app.listen(PORT, () => {
    console.log(`Savor server running on port ${PORT}`);
});
