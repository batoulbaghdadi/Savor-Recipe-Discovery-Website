
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/logoNav.png";
import "../styles/NavBar.css";

function NavBar() {
  const navigate = useNavigate();

  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem("user") || "null")
  );

  useEffect(() => {
    function updateUser() {
      setUser(JSON.parse(localStorage.getItem("user") || "null"));
    }

    window.addEventListener("authChanged", updateUser);

    return () => {
      window.removeEventListener("authChanged", updateUser);
    };
  }, []);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    window.dispatchEvent(new Event("authChanged"));

    navigate("/home");
  }

  return (
    <nav className="navbar">

      <Link to="/home" className="navbar-logo-link">
        <img src={logo} alt="Savor Logo" className="navbar-logo-img" />
        <span className="navbar-logo-text">AVOR</span>
      </Link>

      <div className="navbar-links">

        <Link to="/home" className="nav-item">Home</Link>
        <Link to="/recipes" className="nav-item">Recipes</Link>
        <Link to="/Favorites" className="nav-item">Favorites</Link>
        <Link to="/about" className="nav-item">About</Link>

        {user?.role === "admin" && (
          <Link to="/admin" className="nav-item">
            Manage Recipes
          </Link>
        )}

        {user ? (
          <button className="nav-account-btn" onClick={handleLogout}>
            Logout
          </button>
        ) : (
          <Link to="/account" className="nav-account-btn">
            Create Account
          </Link>
        )}

      </div>
    </nav>
  );
}

export default NavBar;
