const express = require("express");
const {
    registerUser,
    loginUser,
    forgotPassword,
    resetPassword
} = require("../controllers/authController");

const router = express.Router();

// User Registration Route
router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

// Test Authentication Route
router.get("/test", (req, res) => {
    res.json({
        success: true,
        message: "CRAVORA Authentication API is working!"
    });
});

module.exports = router;