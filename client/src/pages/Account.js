
import { Link } from "react-router-dom";
import "../styles/Login.css";

function Account() {
  return (
    <div className="login-container">
      <div className="login-form account-form">

        <h2>Welcome to Savor</h2>

        <p className="login-subtitle">
          Your next favorite meal is waiting.
          Join our community or welcome back!
        </p>

        <Link to="/login" className="btn btn-login account-choice">
          Log In
        </Link>

        <Link to="/SignUp" className="btn btn-account-choice account-choice">
          Create an Account
        </Link>

      </div>
    </div>
  );
}

export default Account;
