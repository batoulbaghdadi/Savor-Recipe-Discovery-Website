
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/AdminRecipes.css";
function AdminRecipes() {
    const navigate = useNavigate();

    const [recipes, setRecipes] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState("");

    const emptyForm = {
        name: "",
        category: "",
        prep_time: "",
        cook_time: "",
        servings: "1",
        difficulty: "Easy",
        image_url: "",
        description: "",
        ingredients: "",
        instructions: ""
    };

    const [form, setForm] = useState(emptyForm);

    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "null");

    useEffect(() => {
        if (!token || user?.role !== "admin") {
            navigate("/home");
            return;
        }

        fetchRecipes();
    }, []);

    const fetchRecipes = async () => {
        try {
            const response = await axios.get("https://savor-recipe-discovery-website.onrender.com/api/recipes");
            setRecipes(response.data);
        } catch (error) {
            setMessage("Could not load recipes.");
        }
    };

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        const recipeData = {
            ...form,
            prep_time: Number(form.prep_time),
            cook_time: Number(form.cook_time),
            servings: Number(form.servings),
            ingredients: form.ingredients
                .split("\n")
                .map(item => item.trim())
                .filter(item => item !== ""),
            instructions: form.instructions
                .split("\n")
                .map(item => item.trim())
                .filter(item => item !== "")
        };

        try {
            if (editingId) {
                await axios.put(
                    `https://savor-recipe-discovery-website.onrender.com/api/recipes/${editingId}`,
                    recipeData,
                    {
                        headers: { Authorization: `Bearer ${token}` }
                    }
                );

                setMessage("Recipe updated successfully!");
            } else {
                await axios.post(
                    "https://savor-recipe-discovery-website.onrender.com/api/recipes",
                    recipeData,
                    {
                        headers: { Authorization: `Bearer ${token}` }
                    }
                );

                setMessage("Recipe added successfully!");
            }

            setForm(emptyForm);
            setEditingId(null);
            fetchRecipes();

        } catch (error) {
            setMessage(error.response?.data?.message || "Something went wrong.");
        }
    };

   
const handleEdit = (recipe) => {
    const parseList = (value) => {
        if (Array.isArray(value)) return value;

        try {
            return JSON.parse(value || "[]");
        } catch {
            return [];
        }
    };

    setEditingId(recipe.id);

    setForm({
        name: recipe.name || "",
        category: recipe.category || "",
        prep_time: recipe.prep_time ?? "",
        cook_time: recipe.cook_time ?? "",
        servings: recipe.servings ?? "1",
        difficulty: recipe.difficulty || "Easy",
        image_url: recipe.image_url || "",
        description: recipe.description || "",
        ingredients: parseList(recipe.ingredients).join("\n"),
        instructions: parseList(recipe.instructions).join("\n")
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
};


    const handleCancel = () => {
        setEditingId(null);
        setForm(emptyForm);
        setMessage("");
    };
const handleDelete = async (recipe) => {
    console.log("Token:", token ? "EXISTS" : "MISSING");
    console.log("User:", user);

    // Keep the rest of your function unchanged
    const confirmed = window.confirm(
        `Are you sure you want to delete "${recipe.name}"?`
    );

    if (!confirmed) return;

    try {
        await axios.delete(
            `https://savor-recipe-discovery-website.onrender.com/api/recipes/${recipe.id}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        setMessage("Recipe deleted successfully!");

        // If the deleted recipe was being edited, clear the form
        if (editingId === recipe.id) {
            setEditingId(null);
            setForm(emptyForm);
        }

        fetchRecipes();

    } catch (error) {
        setMessage(
            error.response?.data?.message || "Could not delete recipe."
        );
    }
};


    return (
        <div className="admin-recipes">
            <h1>Manage Recipes</h1>
            <p>Add new recipes or update existing ones.</p>

            <form onSubmit={handleSubmit} className="admin-recipe-form">
                <h2>{editingId ? "Edit Recipe" : "Add New Recipe"}</h2>

                <input
                    name="name"
                    placeholder="Recipe name"
                    value={form.name}
                    onChange={handleChange}
                    required
                />

                <input
                    name="category"
                    placeholder="Category"
                    value={form.category}
                    onChange={handleChange}
                    required
                />

                <input
                    type="number"
                    name="prep_time"
                    placeholder="Preparation time (minutes)"
                    value={form.prep_time}
                    onChange={handleChange}
                    min="0"
                    required
                />

                <input
                    type="number"
                    name="cook_time"
                    placeholder="Cooking time (minutes)"
                    value={form.cook_time}
                    onChange={handleChange}
                    min="0"
                    required
                />

                <input
                    type="number"
                    name="servings"
                    placeholder="Servings"
                    value={form.servings}
                    onChange={handleChange}
                    min="1"
                    required
                />

                <select
                    name="difficulty"
                    value={form.difficulty}
                    onChange={handleChange}
                >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                </select>

                <input
                    name="image_url"
                    placeholder="Image URL"
                    value={form.image_url}
                    onChange={handleChange}
                />

                <textarea
                    name="description"
                    placeholder="Recipe description"
                    value={form.description}
                    onChange={handleChange}
                    required
                />

                <label>Ingredients (one per line)</label>
                <textarea
                    name="ingredients"
                    placeholder={"2 eggs\n1 cup flour\n1 cup milk"}
                    value={form.ingredients}
                    onChange={handleChange}
                    required
                />

                <label>Instructions (one step per line)</label>
                <textarea
                    name="instructions"
                    placeholder={"Mix the ingredients\nBake for 20 minutes"}
                    value={form.instructions}
                    onChange={handleChange}
                    required
                />

                <button type="submit">
                    {editingId ? "Save Changes" : "Add Recipe"}
                </button>

                {editingId && (
                    <button type="button" onClick={handleCancel}>
                        Cancel
                    </button>
                )}

                {message && <p>{message}</p>}
            </form>

           
<h2>Existing Recipes</h2>

<div className="admin-recipe-list">
    {recipes.map((recipe) => (
        <div className="admin-recipe-item" key={recipe.id}>
            <div>
                <h3>{recipe.name}</h3>
                <p>{recipe.category}</p>
            </div>

            <div className="admin-recipe-actions">
                <button onClick={() => handleEdit(recipe)}>
                    Edit
                </button>

                <button
                    className="delete-recipe-btn"
                    onClick={() => handleDelete(recipe)}
                >
                    Delete
                </button>
            </div>
        </div>
    ))}
</div>

            
            
        </div>
    );
}

export default AdminRecipes;
