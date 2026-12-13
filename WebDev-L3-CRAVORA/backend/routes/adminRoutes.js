
const express = require("express");
const router = express.Router();

const { protect, adminOnly } = require("../middleware/authMiddleware");

const {
  getDashboardStats,
  getAllOrders,
  updateOrderStatus,
} = require("../controllers/adminController");

// Admin Dashboard Statistics
router.get("/dashboard", protect, adminOnly, getDashboardStats);

// Get All Orders
router.get("/orders", protect, adminOnly, getAllOrders);

// Update Order Status
router.patch("/orders/:id/status", protect, adminOnly, updateOrderStatus);

module.exports = router;
