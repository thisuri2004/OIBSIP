
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Phone,
  User,
  ShoppingBag,
} from "lucide-react";
import API from "../services/api";
import "./Checkout.css";

function Checkout() {
  const navigate = useNavigate();

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: "",
    city: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setCustomer({
      ...customer,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const savedCart = JSON.parse(localStorage.getItem("cravoraCart") || "[]");

    if (savedCart.length === 0) {
      alert("Your cart is empty. Please add pizzas first.");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post("/orders/create", {
        customer,
        items: savedCart.map((item) => ({
          id: item.id,
          name: item.name,
          price: Number(item.price),
          quantity: Number(item.quantity),
        })),
      });

      if (response.data.success) {
        navigate("/payment", {
          state: {
            order: response.data.order,
          },
        });
      }
    } catch (error) {
      console.error("Order creation error:", error);
      alert(
        error.response?.data?.message ||
        "Unable to create your order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-page">
      <header className="checkout-header">
        <button type="button" onClick={() => navigate("/")}>
          <ArrowLeft size={18} /> Back to Menu
        </button>

        <h2>CRAVORA<span>.</span></h2>

        <div className="checkout-header-label">
          <ShoppingBag size={18} /> Checkout
        </div>
      </header>

      <main className="checkout-container">
        <div className="checkout-heading">
          <span>ALMOST THERE</span>
          <h1>Complete Your <span>Order.</span></h1>
          <p>Enter your delivery details to continue.</p>
        </div>

        <form className="checkout-form" onSubmit={handleSubmit}>
          <div className="checkout-section-title">
            <MapPin size={19} />
            <h2>Delivery Information</h2>
          </div>

          <label>Full Name</label>
          <div className="checkout-input">
            <User size={18} />
            <input
              type="text"
              name="name"
              placeholder="Enter your full name"
              value={customer.name}
              onChange={handleChange}
              required
            />
          </div>

          <label>Phone Number</label>
          <div className="checkout-input">
            <Phone size={18} />
            <input
              type="tel"
              name="phone"
              placeholder="Enter 10-digit phone number"
              value={customer.phone}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, "").slice(0, 10);
                setCustomer({ ...customer, phone: value });
              }}
              pattern="[0-9]{10}"
              maxLength={10}
              minLength={10}
              title="Please enter exactly 10 digits"
              required
            />
          </div>

          <label>Delivery Address</label>
          <div className="checkout-input">
            <MapPin size={18} />
            <input
              type="text"
              name="address"
              placeholder="House number, street name"
              value={customer.address}
              onChange={handleChange}
              required
            />
          </div>

          <label>City</label>
          <div className="checkout-input">
            <MapPin size={18} />
            <input
              type="text"
              name="city"
              placeholder="Enter your city"
              value={customer.city}
              onChange={handleChange}
              required
            />
          </div>

          <button
            type="submit"
            className="checkout-submit"
            disabled={loading}
          >
            {loading ? "Creating Order..." : "Continue to Payment"}
          </button>
        </form>
      </main>
    </div>
  );
}

export default Checkout;
