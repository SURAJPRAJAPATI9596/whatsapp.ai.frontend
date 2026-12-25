import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { LoadingState } from "../../../components/common/LoadingState";
import { useAuth } from "../hooks/useAuth";

export function RegisterPage() {
  const { isAuthenticated, isLoading, register } = useAuth();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isLoading) {
    return <LoadingState label="Checking your account…" />;
  }

  if (isAuthenticated) {
    return <Navigate replace to="/dashboard" />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      await register({ displayName: displayName.trim(), email: email.trim(), password });
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      setError(requestError.message || "Unable to create your account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="login-page">
      <section aria-labelledby="register-title" className="login-card">
        <Link className="login-back-link" to="/login">
          <span>Already have an account? Sign in</span>
        </Link>
        <div className="login-brand-mark login-brand-mark--logo" aria-hidden="true">
          <img
            alt=""
            className="login-logo-image"
            src="/brandLogo.png"
          />
        </div>
        <p className="page-eyebrow">GET STARTED</p>
        <h1 className="login-title" id="register-title">
          Create your account
        </h1>
        <p className="login-description">
          Your conversations and settings stay private to your account.
        </p>
        {error && (
          <p className="login-error" role="alert">
            {error}
          </p>
        )}
        <form className="account-auth-form" onSubmit={handleSubmit}>
          <label className="account-auth-field">
            <span>Name</span>
            <input
              autoComplete="name"
              autoFocus
              maxLength={80}
              minLength={2}
              onChange={(event) => setDisplayName(event.target.value)}
              required
              value={displayName}
            />
          </label>
          <label className="account-auth-field">
            <span>Email</span>
            <input
              autoComplete="email"
              maxLength={254}
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>
          <label className="account-auth-field">
            <span>Password</span>
            <input
              autoComplete="new-password"
              maxLength={128}
              minLength={12}
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>
          <p className="account-auth-hint">
            Use at least 12 characters.
          </p>
          <button
            className="button button--primary account-auth-submit"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Creating account…" : "Create account"}
          </button>
        </form>
      </section>
    </main>
  );
}
