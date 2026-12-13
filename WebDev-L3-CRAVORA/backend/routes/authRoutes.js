
const express = require("express");

const {
    registerUser,
    verifyEmail,
    loginUser,
    forgotPassword,
    resetPassword
} = require("../controllers/authController");

const router = express.Router();

// User Registration
router.post("/register", registerUser);

// Email Verification
router.get("/verify-email/:token", verifyEmail);

// User Login
router.post("/login", loginUser);

// Forgot Password
router.post("/forgot-password", forgotPassword);

// Reset Password
router.post("/reset-password/:token", resetPassword);

// Test Authentication Route
router.get("/test", (req, res) => {
    res.json({
        success: true,
        message: "CRAVORA Authentication API is working!"
    });
});

module.exports = router;
