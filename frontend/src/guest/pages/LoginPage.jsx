import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import ContentCard from "../../components/ContentCard";
import useAuth from "../../hooks/useAuth";
import "../styles/auth.css";

function getDefaultPath(user) {
  if (user.role === "admin") return "/admin";
  if (user.role === "organization") return "/organization/dashboard";
  return "/";
}

function getPostLoginPath(user, requestedLocation) {
  const requestedPath = requestedLocation?.pathname;
  if (
    typeof requestedPath !== "string" ||
    !requestedPath.startsWith("/") ||
    requestedPath.startsWith("//")
  ) {
    return getDefaultPath(user);
  }
  return `${requestedPath}${requestedLocation.search || ""}${requestedLocation.hash || ""}`;
}

function LoginPage() {
  const { user, login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState(location.state?.email || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user) {
    return (
      <Navigate
        to={getPostLoginPath(user, location.state?.from)}
        replace
      />
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const authenticatedUser = await login({ email, password });
      navigate(
        getPostLoginPath(authenticatedUser, location.state?.from),
        { replace: true },
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to sign in. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page auth-page--login">
      <ContentCard
        bodyClassName="auth-card-body"
        className="auth-card auth-card--login"
        title="Sign in to your account"
        titleLevel={1}
      >
        <p className="guest-eyebrow">WELCOME BACK</p>
        {location.state?.registered && (
          <p className="auth-message auth-message--success" role="status">
            Registration complete. Sign in to continue.
          </p>
        )}
        {error && (
          <p className="auth-message auth-message--error" role="alert">
            {error}
          </p>
        )}
        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            autoComplete="username"
            required
            maxLength={255}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <button
            className="guest-button guest-button--primary"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <p className="auth-alternate">
          New to Opportunii? <Link to="/register">Create an account</Link>
        </p>
      </ContentCard>
    </main>
  );
}

export default LoginPage;
