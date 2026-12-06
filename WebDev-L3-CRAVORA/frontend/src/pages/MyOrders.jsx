import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Package, Clock, ShoppingBag, RefreshCw } from "lucide-react";
import API from "../services/api";
import "./MyOrders.css";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/orders");

      if (response.data.success) {
        setOrders(response.data.orders);
      }
    } catch (err) {
      console.error("Fetch Orders Error:", err);
      setError("Unable to load orders. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-LK", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const formatStatus = (status) => {
    return status.replaceAll("_", " ");
  };

  return (
    <div className="my-orders-page">
      <div className="my-orders-container">
        <Link to="/" className="orders-back">
          <ArrowLeft size={18} /> Back to Home
        </Link>

        <div className="orders-heading">
          <div>
            <span className="orders-eyebrow">YOUR CRAVORA ACCOUNT</span>
            <h1>My Orders</h1>
            <p>Track and review your pizza orders.</p>
          </div>

          <button
            className="orders-refresh"
            onClick={fetchOrders}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="orders-message">
            <div className="orders-loader"></div>
            <p>Loading your orders...</p>
          </div>
        ) : error ? (
          <div className="orders-message">
            <p>{error}</p>
            <button onClick={fetchOrders}>Try Again</button>
          </div>
        ) : orders.length === 0 ? (
          <div className="orders-empty">
            <ShoppingBag size={45} />
            <h2>No Orders Yet</h2>
            <p>Your delicious CRAVORA orders will appear here.</p>
            <Link to="/" className="orders-shop-button">
              Explore Menu
            </Link>
          </div>
        ) : (
          <>
            <div className="orders-count">
              <Package size={18} />
              {orders.length} {orders.length === 1 ? "Order" : "Orders"} Found
            </div>

            <div className="orders-list">
              {orders.map((order) => (
                <div className="order-card" key={order._id}>
                  <div className="order-card-header">
                    <div>
                      <span className="order-label">ORDER ID</span>
                      <strong>#{order._id}</strong>
                    </div>

                    <span
                      className={`order-status status-${order.orderStatus}`}
                    >
                      {formatStatus(order.orderStatus)}
                    </span>
                  </div>

                  <div className="order-date">
                    <Clock size={15} />
                    {formatDate(order.createdAt)}
                  </div>

                  <div className="order-items">
                    {order.items?.map((item, index) => (
                      <div className="order-item" key={index}>
                        <span>
                          {item.name} × {item.quantity}
                        </span>
                        <strong>
                          LKR{" "}
                          {(item.price * item.quantity).toLocaleString("en-LK")}
                        </strong>
                      </div>
                    ))}
                  </div>

                  <div className="order-card-footer">
                    <div>
                      <span>Payment Status</span>
                      <strong
                        className={`payment-status payment-${order.paymentStatus}`}
                      >
                        {formatStatus(order.paymentStatus)}
                      </strong>
                    </div>

                    <div className="order-total">
                      <span>Total Amount</span>
                      <strong>
                        LKR {Number(order.totalAmount).toLocaleString("en-LK")}
                      </strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default MyOrders;