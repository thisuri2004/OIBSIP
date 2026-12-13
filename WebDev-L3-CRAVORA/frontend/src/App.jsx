
import React, { useState } from "react";
import {
  ShoppingBag,
  ArrowRight,
  Clock,
  Star,
  Flame,
  Pizza,
  Leaf,
  ChefHat,
} from "lucide-react";
import "./App.css";
import { Routes, Route, Link } from "react-router-dom";

import ResetPassword from "./pages/ResetPassword";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Checkout from "./pages/Checkout";
import Payment from "./pages/Payment";
import MyOrders from "./pages/MyOrders";
import VerifyEmail from "./pages/VerifyEmail";
import AdminDashboard from "./pages/AdminDashboard";

const pizzas = [
  {
    id: 1,
    name: "Pepperoni Feast",
    description: "Classic pepperoni, mozzarella and rich tomato sauce.",
    price: 2450,
    tag: "BEST SELLER",
    image:
      "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=700",
  },
  {
    id: 2,
    name: "Italian Margherita",
    description: "Fresh basil, creamy mozzarella and signature sauce.",
    price: 1950,
    tag: "CLASSIC",
    image:
      "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=700",
  },
  {
    id: 3,
    name: "BBQ Chicken",
    description: "Smoky BBQ chicken, onions and melted cheese.",
    price: 2750,
    tag: "POPULAR",
    image:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=700",
  },
];

function HomePage() {
 const [cart, setCart] = useState(() => {
  const savedCart = localStorage.getItem("cravoraCart");
  return savedCart ? JSON.parse(savedCart) : [];
});
const [cartOpen, setCartOpen] = useState(false);

const addToCart = (pizza) => {
  setCart((currentCart) => {
    const existing = currentCart.find((item) => item.id === pizza.id);

    if (existing) {
      return currentCart.map((item) =>
        item.id === pizza.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    }

    return [...currentCart, { ...pizza, quantity: 1 }];
  });
};
React.useEffect(() => {
  localStorage.setItem("cravoraCart", JSON.stringify(cart));
}, [cart]);
  return (
    <div className="app">
      <nav className="navbar">
        <a href="#home" className="logo">
          CRAV<span>O</span>RA<span className="logo-dot">.</span>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#menu">Our Menu</a>
          <a href="#about">About Us</a>
          <Link to="/my-orders">My Orders</Link>
          <a href="#contact">Contact</a>
        </div>

        <div className="nav-actions">
          <button
              className="cart-button"
              onClick={() => setCartOpen(!cartOpen)}
          >
          <ShoppingBag size={19} />
            <span>
             {cart.reduce((total, item) => total + item.quantity, 0)}
            </span>
          </button>

          <Link to="/login" className="login-button">
            Sign In
          </Link>
        </div>
      </nav>
      {cartOpen && (
  <div
    className="cart-overlay"
    onClick={() => setCartOpen(false)}
  >
    <section
      className="cart-drawer"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="cart-header">
        <h2>Your Cart</h2>
        <button onClick={() => setCartOpen(false)}>×</button>
      </div>

      {cart.length === 0 ? (
        <div className="empty-cart">
          <ShoppingBag size={42} />
          <h3>Your cart is empty</h3>
          <p>Add some delicious pizzas to get started!</p>
        </div>
      ) : (
        <>
          <div className="cart-items">
            {cart.map((item) => (
              <div className="cart-item" key={item.id}>
                <div>
                  <h3>{item.name}</h3>
                  <p>LKR {item.price.toLocaleString()}</p>

                  <div className="quantity-controls">
                    <button
                      onClick={() =>
                        setCart((items) =>
                          items.map((pizza) =>
                            pizza.id === item.id
                              ? {
                                  ...pizza,
                                  quantity: Math.max(1, pizza.quantity - 1),
                                }
                              : pizza
                          )
                        )
                      }
                    >
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() =>
                        setCart((items) =>
                          items.map((pizza) =>
                            pizza.id === item.id
                              ? { ...pizza, quantity: pizza.quantity + 1 }
                              : pizza
                          )
                        )
                      }
                    >
                      +
                    </button>
                  </div>
                </div>

                <button
                  className="remove-item"
                  onClick={() =>
                    setCart((items) =>
                      items.filter((pizza) => pizza.id !== item.id)
                    )
                  }
                >
                  Remove
                </button>
              </div>
            ))}
          </div>

          <div className="cart-total">
            <span>Total</span>
            <strong>
              LKR{" "}
              {cart
                .reduce(
                  (total, item) => total + item.price * item.quantity,
                  0
                )
                .toLocaleString()}
            </strong>
          </div>

          <Link to="/checkout" className="checkout-button">
            Proceed to Checkout
          </Link>
        </>
      )}
    </section>
  </div>
)}

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <div className="hero-label">
              <Flame size={15} />
              <span>FRESH FROM OUR OVEN</span>
            </div>

            <h1>
              CRAFT YOUR
              <br />
              <span>CRAVING.</span>
            </h1>

            <p>
              Not just pizza. It's an experience. Discover handcrafted
              flavours, fresh ingredients and unforgettable bites.
            </p>

            <div className="hero-buttons">
              <a href="#menu" className="primary-button">
                Explore Menu <ArrowRight size={18} />
              </a>
              <a href="#about" className="secondary-button">
                Discover More
              </a>
            </div>

            <div className="hero-stats">
              <div>
                <strong>4.9<span>/5</span></strong>
                <small>Customer Rating</small>
              </div>
              <div className="stat-divider"></div>
              <div>
                <strong>30<span> min</span></strong>
                <small>Fast Delivery</small>
              </div>
            </div>
          </div>

          <div className="hero-image">
            <div className="hero-image-glow"></div>
            <img
              src="https://images.unsplash.com/photo-1579751626657-72bc17010498?w=1000"
              alt="Freshly baked delicious pizza"
            />
            <div className="floating-card">
              <div className="floating-icon">
                <Clock size={20} />
              </div>
              <div>
                <strong>Fresh & Hot</strong>
                <small>Made just for you</small>
              </div>
            </div>
            <div className="hero-image-caption">MADE WITH PASSION.</div>
          </div>
        </section>

        <section className="features" id="about">
          <div className="feature-item">
            <div className="feature-icon">
              <ChefHat size={23} />
            </div>
            <div>
              <h3>Handcrafted</h3>
              <p>Made fresh by our chefs</p>
            </div>
          </div>

          <div className="feature-item">
            <div className="feature-icon">
              <Leaf size={23} />
            </div>
            <div>
              <h3>Fresh Ingredients</h3>
              <p>Quality in every bite</p>
            </div>
          </div>

          <div className="feature-item">
            <div className="feature-icon">
              <Clock size={23} />
            </div>
            <div>
              <h3>Quick Delivery</h3>
              <p>Hot pizza at your door</p>
            </div>
          </div>
        </section>

        <section className="menu-section" id="menu">
          <div className="section-heading">
            <div>
              <span className="section-label">A LITTLE SLICE OF HEAVEN</span>
              <h2>Our Signature <span>Pizzas.</span></h2>
              <p>Discover the flavours everyone's talking about.</p>
            </div>

            <a href="#menu" className="view-menu">
              View All <ArrowRight size={17} />
            </a>
          </div>

          <div className="pizza-grid">
            {pizzas.map((pizza) => (
              <article className="pizza-card" key={pizza.id}>
                <div className="pizza-image">
                  <img src={pizza.image} alt={pizza.name} />
                  <span className="pizza-tag">{pizza.tag}</span>
                  <button
                    className="add-button"
                    aria-label="Add to cart"
                    onClick={() => addToCart(pizza)}
                  >
                  +
                  </button>
                </div>

                <div className="pizza-details">
                  <div className="pizza-rating">
                    <Star size={14} fill="currentColor" />
                    <span>4.9</span>
                  </div>
                  <h3>{pizza.name}</h3>
                  <p>{pizza.description}</p>
                  <div className="pizza-bottom">
                    <strong>
                      LKR {pizza.price.toLocaleString("en-US")}
                    </strong>
                    <button
                      className="order-button"
                      onClick={() => addToCart(pizza)}
                    >
                      Order Now <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="custom-banner">
          <div className="custom-icon">
            <Pizza size={34} />
          </div>
          <div>
            <span>YOUR PIZZA. YOUR RULES.</span>
            <h2>Create Your Own Masterpiece.</h2>
            <p>Choose your base, sauce, cheese and favourite toppings.</p>
          </div>
          <button className="custom-button">
            Build Your Pizza <ArrowRight size={18} />
          </button>
        </section>
      </main>

      <footer id="contact">
        <a href="#home" className="logo">
          CRAV<span>O</span>RA<span className="logo-dot">.</span>
        </a>
        <p>CRAFT YOUR CRAVING. · Made with passion.</p>
        <span>© 2026 CRAVORA. All rights reserved.</span>
      </footer>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-email/:token" element={<VerifyEmail />} />
      <Route
        path="/reset-password/:token"
        element={<ResetPassword />}
      />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/payment" element={<Payment />} />
      <Route path="/my-orders" element={<MyOrders />} />
      <Route path="/admin" element={<AdminDashboard />} />
    </Routes>
  );
}

export default App;
