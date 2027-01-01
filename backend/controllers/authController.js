
import db from "../config/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
// SIGNUP
export const signup = (req, res) => {

    const { username, email, password } = req.body;

    // 1. Validate input
    if (!username || !email || !password) {
        return res.status(400).json({
            message: "All fields are required."
        });
    }

    if (username.trim().length < 3) {
        return res.status(400).json({
            message: "Username must be at least 3 characters."
        });
    }

    if (password.length < 8) {
        return res.status(400).json({
            message: "Password must be at least 8 characters."
        });
    }

    const cleanUsername = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    // 2. Check if email or username already exists
    const checkQuery = `
        SELECT id FROM users
        WHERE email = ? OR username = ?
    `;

    db.query(
        checkQuery,
        [cleanEmail, cleanUsername],
        async (err, result) => {

            if (err) {
                console.log(err);
                return res.status(500).json({
                    message: "Database error."
                });
            }

            if (result.length > 0) {
                return res.status(409).json({
                    message: "Email or username already exists."
                });
            }

            try {

                // 3. Hash the password
                const hashedPassword = await bcrypt.hash(password, 10);

                // 4. Insert the new user
                const insertQuery = `
                    INSERT INTO users
                    (username, email, password_hash)
                    VALUES (?, ?, ?)
                `;

                db.query(
                    insertQuery,
                    [cleanUsername, cleanEmail, hashedPassword],
                    (err, result) => {

                        if (err) {
                            console.log(err);
                            return res.status(500).json({
                                message: "Could not create account."
                            });
                        }
// Generate JWT token
const token = jwt.sign(
    {
        id: result.insertId,
        role: "user"
    },
    process.env.JWT_SECRET,
    {
        expiresIn: "1h"
    }
);

// Send successful response
res.status(201).json({
    message: "Account created successfully!",
    token: token,
    user: {
        id: result.insertId,
        username: cleanUsername,
        email: cleanEmail,
        role: "user"
    }
});

                    }
                );

            } catch (error) {
                console.log(error);

                res.status(500).json({
                    message: "Password processing failed."
                });
            }
        }
    );
};

export const login = (req, res) => {

    const { email, password } = req.body;

    // 1. Validate input
    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password are required."
        });
    }

    const cleanEmail = email.trim().toLowerCase();

    // 2. Find user in database
    const query = `
        SELECT * FROM users
        WHERE email = ?
    `;

    db.query(query, [cleanEmail], async (err, result) => {

        if (err) {
            console.log(err);
            return res.status(500).json({
                message: "Database error."
            });
        }

        // 3. Check if user exists
        if (result.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const user = result[0];

        try {

            // 4. Compare entered password with stored hash
            const isMatch = await bcrypt.compare(
                password,
                user.password_hash
            );

            if (!isMatch) {
                return res.status(401).json({
                    message: "Invalid email or password."
                });
            }

            // 5. Generate JWT token
            const token = jwt.sign(
                {
                    id: user.id,
                    role: user.role
                },
                process.env.JWT_SECRET,
                {
                    expiresIn: "1h"
                }
            );

            // 6. Send successful response
            res.status(200).json({
                message: "Login successful!",
                token: token,
                user: {
                    id: user.id,
                    username: user.username,
                    email: user.email,
                    role: user.role
                }
            });

        } catch (error) {
            console.log(error);

            res.status(500).json({
                message: "Login failed."
            });
        }

    });
};
