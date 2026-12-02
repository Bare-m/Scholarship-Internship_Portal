import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import ContentCard from "../../components/ContentCard";
import useAuth from "../../hooks/useAuth";
import "../styles/auth.css";

function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user) {
    return (
      <Navigate
        to={
          user.role === "admin"
            ? "/admin"
            : user.role === "organization"
              ? "/organization/dashboard"
              : "/"
        }
        replace
      />
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if ([...password].length < 8 || new TextEncoder().encode(password).length > 72) {
      setError("Password must be at least 8 characters and no more than 72 UTF-8 bytes.");
      return;
    }

    setIsSubmitting(true);
    try {
      await register({ fullName, email, password });
      navigate("/login", {
        replace: true,
        state: { registered: true, email: email.trim() },
      });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to create your account. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <ContentCard
        bodyClassName="auth-card-body"
        className="auth-card"
        title="Create a student account"
        titleLevel={1}
      >
        <p className="guest-eyebrow">JOIN SCHOLARPORTAL</p>
        {error && (
          <p className="auth-message auth-message--error" role="alert">
            {error}
          </p>
        )}
        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="register-name">Full name</label>
          <input
            id="register-name"
            type="text"
            autoComplete="name"
            required
            maxLength={150}
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
          />
          <label htmlFor="register-email">Email</label>
          <input
            id="register-email"
            type="email"
            autoComplete="email"
            required
            maxLength={255}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <label htmlFor="register-password">Password</label>
          <input
            id="register-password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <p className="auth-help">
            Use at least 8 characters. Passwords are limited to 72 UTF-8 bytes.
          </p>
          <button
            className="guest-button guest-button--primary"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Creating account..." : "Create account"}
          </button>
        </form>
        <p className="auth-alternate">
          Already registered? <Link to="/login">Sign in</Link>
          {" "}· Represent an organization?{" "}
          <Link to="/register/organization">Create an organization account</Link>
        </p>
      </ContentCard>
    </main>
  );
}

export default RegisterPage;
