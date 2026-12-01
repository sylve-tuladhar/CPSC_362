
import { useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { registerOrLogin } from "../auth";
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [touched, setTouched] = useState(false);

  const normalizedUsername = username.trim();

  const isValid =
    /^[a-zA-Z0-9_ -]{2,24}$/.test(normalizedUsername);

  function validateUsername(value) {
    const name = value.trim();

    if (!name) {
      return "Please enter a username.";
    }

    if (name.length < 2) {
      return "Your username needs at least 2 characters.";
    }

    if (name.length > 24) {
      return "Your username cannot exceed 24 characters.";
    }

    if (!/^[a-zA-Z0-9_ -]+$/.test(name)) {
      return "Use letters, numbers, spaces, hyphens, or underscores.";
    }

    return "";
  }

  function handleChange(event) {
    const value = event.target.value;

    setUsername(value);

    if (touched) {
      setError(validateUsername(value));
    } else {
      setError("");
    }
  }

  function handleSubmit(event) {
    event.preventDefault();

    setTouched(true);

    const validationError =
      validateUsername(username);

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      registerOrLogin(normalizedUsername);

      navigate(
        location.state?.from || "/your-projects",
        { replace: true }
      );
    } catch {
      setError(
        "Unable to access your workspace. Please try again."
      );
    }
  }

  return (
    <main className="login-page">

      {/* Decorative background */}

      <div
        className="login-decoration"
        aria-hidden="true"
      >
        <div className="login-shape login-shape-one" />
        <div className="login-shape login-shape-two" />
        <div className="login-shape login-shape-three" />
        <div className="login-sparkle">✳</div>
      </div>

      {/* Login card */}

      <div className="login-card">

        <Link
          className="login-logo"
          to="/homepage"
        >
          PortfolioBuilder<span>.</span>
        </Link>

        <div className="login-heading">

          <div className="login-welcome-label">
            <span />
            YOUR CREATIVE WORKSPACE
          </div>

          <h1>
            Log in to your <em>workspace.</em>
          </h1>

          <p className="login-description">
            Enter a username to create or return to
            your personal portfolio workspace.
          </p>

        </div>

        <form
          className="login-form"
          onSubmit={handleSubmit}
          noValidate
        >

          <div className="login-label-row">

            <label htmlFor="username">
              Username
            </label>

            <span className="login-character-count">
              {username.length}/24
            </span>

          </div>

          <div
            className={`login-input-wrapper ${
              error ? "has-error" : ""
            } ${
              isValid ? "is-valid" : ""
            }`}
          >

            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
            </svg>

            <input
              id="username"
              name="username"
              type="text"
              value={username}
              onChange={handleChange}
              onBlur={() => {
                setTouched(true);
                setError(validateUsername(username));
              }}
              placeholder="Enter your username"
              autoComplete="username"
              maxLength={24}
              aria-invalid={Boolean(error)}
              aria-describedby="login-input-feedback"
            />

            {isValid && (
              <span
                className="login-valid-icon"
                aria-hidden="true"
              >
                ✓
              </span>
            )}

          </div>

          <div
            id="login-input-feedback"
            className="login-input-feedback"
            aria-live="polite"
          >

            {error ? (
              <p className="login-error">
                {error}
              </p>
            ) : (
              <p className="login-hint">
                Use 2–24 characters.
              </p>
            )}

          </div>

          <button
            className="login-submit-button"
            type="submit"
            disabled={!isValid}
          >
            <span>Continue</span>
            <span className="login-button-arrow">
              →
            </span>
          </button>

        </form>

        <div className="login-divider" />

        <div className="login-information">

          <span
            className="login-information-icon"
            aria-hidden="true"
          >
            i
          </span>

          <p>
            Your projects are saved locally in this
            browser. Use the same username to return
            to your workspace.
          </p>

        </div>

        <Link
          className="login-home-link"
          to="/homepage"
        >
          <span>←</span>
          Return home
        </Link>

      </div>

      <footer className="login-footer">
        © 2026 PortfolioBuilder
      </footer>

    </main>
  );
}

export default Login;
