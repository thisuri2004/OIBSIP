import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { LockKeyhole, ArrowRight, CheckCircle } from "lucide-react";
import API from "../services/api";
import "./ResetPassword.css";

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post(
        `/auth/reset-password/${token}`,
        { password }
      );

      setMessage(response.data.message);
      setSuccess(true);

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to reset password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="reset-page">
      <div className="reset-card">

        <a href="/" className="reset-logo">
          CRAV<span>O</span>RA<span className="reset-dot">.</span>
        </a>

        <div className="reset-icon">
          {success ? (
            <CheckCircle size={30} />
          ) : (
            <LockKeyhole size={30} />
          )}
        </div>

        <span className="reset-label">ACCOUNT SECURITY</span>

        <h1>
          {success ? (
            <>Password <span>Updated.</span></>
          ) : (
            <>Create a New <span>Password.</span></>
          )}
        </h1>

        <p className="reset-description">
          {success
            ? "Your password has been changed successfully. You can now sign in with your new password."
            : "Choose a strong new password to secure your CRAVORA account."}
        </p>

        {success ? (
          <div className="reset-success">
            <p>{message}</p>

            <button
              className="reset-submit"
              onClick={() => navigate("/")}
            >
              Back to Home <ArrowRight size={18} />
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>

            <label>New Password</label>
            <input
              type="password"
              placeholder="Enter new password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength="8"
              required
            />

            <label>Confirm Password</label>
            <input
              type="password"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength="8"
              required
            />

            {error && (
              <div className="reset-error">{error}</div>
            )}

            <button
              type="submit"
              className="reset-submit"
              disabled={loading}
            >
              {loading ? "Updating..." : "Reset Password"}
              {!loading && <ArrowRight size={18} />}
            </button>

          </form>
        )}

        <div className="reset-footer">
          CRAFT YOUR CRAVING. · CRAVORA © 2026
        </div>

      </div>
    </div>
  );
}

export default ResetPassword;