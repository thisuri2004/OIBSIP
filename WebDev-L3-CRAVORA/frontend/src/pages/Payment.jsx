import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CheckCircle, XCircle, CreditCard, ArrowLeft } from "lucide-react";
import API from "../services/api";
import "./Payment.css";

function Payment() {
  const location = useLocation();
  const navigate = useNavigate();

  const order = location.state?.order;

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  if (!order) {
    return (
      <div className="payment-page">
        <div className="payment-card">
          <h2>No Order Found</h2>
          <p>Please create an order before proceeding to payment.</p>
          <button onClick={() => navigate("/")}>Back to Home</button>
        </div>
      </div>
    );
  }

  const handlePayment = async (status) => {
    try {
      setLoading(true);

      const response = await API.post(
        `/orders/${order._id}/demo-payment`,
        { status }
      );

      if (response.data.success) {
        setResult(status);

        if (status === "paid") {
          localStorage.removeItem("cravoraCart");
        }
      }
    } catch (error) {
      console.error("Demo Payment Error:", error);
      alert(
        error.response?.data?.message ||
        "Payment could not be processed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="payment-page">
      <div className="payment-card">
        <button className="payment-back" onClick={() => navigate("/")}>
          <ArrowLeft size={18} /> Back to Home
        </button>

        {!result ? (
          <>
            <div className="payment-icon">
              <CreditCard size={32} />
            </div>

            <span className="demo-label">DEMO PAYMENT</span>

            <h1>Complete Your Payment</h1>
            <p className="payment-description">
              Review your order and select a demo payment option.
              No real money will be charged.
            </p>

            <div className="payment-summary">
              <div>
                <span>Order ID</span>
                <strong>{order._id}</strong>
              </div>

              <div>
                <span>Customer</span>
                <strong>{order.customer?.name}</strong>
              </div>

              <div>
                <span>Items</span>
                <strong>{order.items?.reduce(
                  (sum, item) => sum + item.quantity, 0
                )}</strong>
              </div>

              <div className="payment-total">
                <span>Total Amount</span>
                <strong>
                  LKR {Number(order.totalAmount).toLocaleString("en-LK")}
                </strong>
              </div>
            </div>

            <button
              className="payment-success-button"
              disabled={loading}
              onClick={() => handlePayment("paid")}
            >
              {loading ? "Processing..." : "Simulate Successful Payment"}
            </button>

            <button
              className="payment-fail-button"
              disabled={loading}
              onClick={() => handlePayment("failed")}
            >
              Simulate Failed Payment
            </button>
          </>
        ) : (
          <div className="payment-result">
            {result === "paid" ? (
              <>
                <CheckCircle size={65} className="success-icon" />
                <h1>Payment Successful!</h1>
                <p>Your CRAVORA order has been confirmed.</p>
                <span className="demo-label">DEMO TRANSACTION</span>
              </>
            ) : (
              <>
                <XCircle size={65} className="failed-icon" />
                <h1>Payment Failed</h1>
                <p>Your demo payment was unsuccessful.</p>
                <span className="demo-label">NO MONEY CHARGED</span>
              </>
            )}

            <button
              className="payment-success-button"
              onClick={() => navigate("/")}
            >
              Back to Home
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Payment;