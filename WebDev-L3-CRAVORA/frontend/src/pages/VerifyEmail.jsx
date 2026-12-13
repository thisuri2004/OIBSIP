
import React, { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2, XCircle, LoaderCircle } from "lucide-react";
import API from "../services/api";
import "./Auth.css";

function VerifyEmail() {
  const { token } = useParams();
  const requestStarted = useRef(false);

  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState(
    "Verifying your email address..."
  );

  useEffect(() => {
    if (requestStarted.current) return;

    requestStarted.current = true;

    const verify = async () => {
      try {
        const response = await API.get(
          `/auth/verify-email/${token}`
        );

        setStatus("success");
        setMessage(response.data.message);
      } catch (error) {
        setStatus("error");
        setMessage(
          error.response?.data?.message ||
          "Email verification failed. Please try again."
        );
      }
    };

    verify();
  }, [token]);

  return (
    <main className="auth-page">
      <div className="auth-decoration auth-decoration-one"></div>
      <div className="auth-decoration auth-decoration-two"></div>

      <section className="auth-card">
        <Link to="/" className="auth-logo">
          <span className="auth-logo-dot"></span>
          CRAVORA
        </Link>

        <div className="auth-heading">
          {status === "loading" && (
            <LoaderCircle size={48} className="animate-spin" />
          )}

          {status === "success" && (
            <CheckCircle2 size={48} color="#22c55e" />
          )}

          {status === "error" && (
            <XCircle size={48} color="#ef4444" />
          )}

          <h1>
            {status === "loading"
              ? "Verifying Email"
              : status === "success"
              ? "Email Verified!"
              : "Verification Failed"}
          </h1>

          <p>{message}</p>
        </div>

        {status !== "loading" && (
          <Link to="/login" className="auth-submit">
            Go to Sign In
          </Link>
        )}
      </section>
    </main>
  );
}

export default VerifyEmail;
