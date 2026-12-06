const express = require("express");
const router = express.Router();
const Order = require("../models/Order");

// CREATE NEW ORDER
router.post("/create", async (req, res) => {
  try {
    const { customer, items } = req.body;

    if (!customer || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Customer details and order items are required.",
      });
    }

    const { name, phone, address, city } = customer;

    if (!name || !phone || !/^[0-9]{10}$/.test(phone) || !address || !city) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid delivery details.",
      });
    }

    const validItems = items.every(
      (item) =>
        Number.isInteger(item.id) &&
        typeof item.name === "string" &&
        item.name.trim() !== "" &&
        Number.isFinite(item.price) &&
        item.price > 0 &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0
    );

    if (!validItems) {
      return res.status(400).json({
        success: false,
        message: "Invalid order items.",
      });
    }

    const formattedItems = items.map((item) => ({
      pizzaId: item.id,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
    }));

    const totalAmount = formattedItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );

    const order = await Order.create({
      customer: { name, phone, address, city },
      items: formattedItems,
      totalAmount,
    });

    return res.status(201).json({
      success: true,
      message: "Order created successfully.",
      order,
    });
  } catch (error) {
    console.error("Create Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create order.",
    });
  }
});
// DEMO PAYMENT
router.post("/:id/demo-payment", async (req, res) => {
  try {
    const { status } = req.body;

    if (!["paid", "failed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status.",
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (order.paymentStatus === "paid") {
      return res.status(400).json({
        success: false,
        message: "This order has already been paid.",
      });
    }

    order.paymentStatus = status;

    if (status === "paid") {
      order.orderStatus = "confirmed";
    }

    await order.save();

    return res.status(200).json({
      success: true,
      message:
        status === "paid"
          ? "Demo payment successful!"
          : "Demo payment failed.",
      order,
    });
  } catch (error) {
    console.error("Demo Payment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process demo payment.",
    });
  }
});
// GET ALL ORDERS (ORDER HISTORY)
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error("Order History Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch order history.",
    });
  }
});

// GET ORDER BY ID
router.get("/:id", async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid order ID.",
    });
  }
});

module.exports = router;