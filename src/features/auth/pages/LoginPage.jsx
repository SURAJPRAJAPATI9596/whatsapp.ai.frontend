import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { LoadingState } from "../../../components/common/LoadingState";

export function LoginPage() {
  const { authError, isAuthenticated, isLoading, login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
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
      await login({ email: email.trim(), password });
      navigate(location.state?.from?.pathname || "/dashboard", {
        replace: true,
      });
    } catch (requestError) {
      setError(requestError.message || "Unable to sign in.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="login-page">
      <section aria-labelledby="login-title" className="login-card">
        <div className="login-brand-mark login-brand-mark--logo" aria-hidden="true">
          <img
            alt=""
            className="login-logo-image"
            src="/brandLogo.png"
          />
        </div>
        <p className="page-eyebrow">YOUR CONVERSA ACCOUNT</p>
        <h1 className="login-title" id="login-title">
          Sign in
        </h1>
        <p className="login-description">
          Sign in to manage your WhatsApp workspace.
        </p>
        {(error || authError) && (
          <p className="login-error" role="alert">
            {error || authError}
          </p>
        )}
        <form className="account-auth-form" onSubmit={handleSubmit}>
          <label className="account-auth-field">
            <span>Email</span>
            <input
              autoComplete="email"
              autoFocus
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
              autoComplete="current-password"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>
          <button
            className="button button--primary account-auth-submit"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="account-auth-switch">
          New to Conversa? <Link to="/register">Create an account</Link>
        </p>
      </section>
    </main>
  );
}
