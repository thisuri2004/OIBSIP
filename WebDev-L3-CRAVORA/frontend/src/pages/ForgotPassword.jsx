
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Mail, LockKeyhole } from "lucide-react";
import API from "../services/api";
import "./Auth.css";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      setLoading(true);

      const response = await API.post("/auth/forgot-password", {
        email,
      });

      setSuccess(
        response.data.message ||
          "If an account exists, password reset instructions have been sent."
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to process your request. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-decoration auth-decoration-one"></div>
      <div className="auth-decoration auth-decoration-two"></div>

      <Link to="/login" className="auth-back">
        <ArrowLeft size={17} /> Back to Sign In
      </Link>

      <section className="auth-card">
        <Link to="/" className="auth-logo">
          <span className="auth-logo-dot"></span>
          CRAVORA
        </Link>

        <div className="auth-heading">
          <h1>Forgot Password?</h1>
          <p>
            Don't worry. Enter your email address and we'll help you reset
            your password.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="auth-field">
            <label className="auth-label">Email Address</label>

            <div className="auth-input-wrap">
              <Mail size={18} />
              <input
                type="email"
                placeholder="Enter your registered email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
          </div>

          {error && <p className="auth-error">{error}</p>}

          {success && (
            <p
              style={{
                color: "#72d69a",
                fontSize: "13px",
                lineHeight: 1.6,
                marginBottom: "16px",
              }}
            >
              {success}
            </p>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? "Sending..." : "Send Reset Instructions"}
          </button>
        </form>

        <p className="auth-switch">
          Remember your password? <Link to="/login">Sign In</Link>
        </p>

        <p className="auth-footer">
          <LockKeyhole size={13} /> Your account security matters to us.
        </p>
      </section>
    </main>
  );
}

export default ForgotPassword;
