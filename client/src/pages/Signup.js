
import { useState } from "react";
import axios from "axios";
import "../styles/Login.css";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!username.trim() || !email.trim() || !password) {
      setError("All fields are required.");
      return;
    }

    if (username.trim().length < 3) {
      setError("Username must be at least 3 characters.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

    const response = await axios.post(
  "https://savor-recipe-discovery-website.onrender.com/api/auth/signup",
  {
    username,
    email,
    password
  }
);

// Save token
localStorage.setItem("token", response.data.token);

// Save user information
localStorage.setItem(
  "user",
  JSON.stringify(response.data.user)
);

// Notify Navbar and Home
window.dispatchEvent(new Event("authChanged"));

// Go to Home
navigate("/home");
      setSuccess(response.data.message);

      setUsername("");
      setEmail("");
      setPassword("");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={handleSubmit}>
        <h2>Create Account</h2>

        <p className="login-subtitle">
          Create an account to access your favorite recipes
        </p>

        <div className="input-group">
          <input
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>

        <div className="input-group">
          <input
            type="email"
            placeholder="Enter your Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="input-group">
          <input
            type="password"
            placeholder="Enter your Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {error && <p className="error-message">{error}</p>}
        {success && <p className="success-message">{success}</p>}

        <button
          type="submit"
          className="btn btn-login"
          disabled={loading}
        >
          {loading ? "Creating Account..." : "Sign Up"}
        </button>
        <p className="account-switch">
  Already have an account? <Link to="/login">Log in</Link>
</p>
      </form>
    </div>
  );
}

export default Signup;
