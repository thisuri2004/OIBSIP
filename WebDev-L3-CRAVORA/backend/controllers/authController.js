
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const sendEmail = require("../utils/sendEmail");

// User Registration
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please fill in all required fields."
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const verificationToken = crypto.randomBytes(32).toString("hex");

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            isVerified: false,
            emailVerificationToken: crypto
                .createHash("sha256")
                .update(verificationToken)
                .digest("hex"),
            emailVerificationExpires: Date.now() + 15 * 60 * 1000
        });

        const frontendURL = process.env.FRONTEND_URL || "http://localhost:5173";

        const verificationURL =
            `${frontendURL}/verify-email/${verificationToken}`;

        try {
            await sendEmail({
                email: user.email,
                subject: "Verify Your CRAVORA Account",
                message: `
                    <div style="font-family: Arial, sans-serif; padding: 25px;">
                        <h2>Welcome to CRAVORA!</h2>
                        <p>Hello ${user.name},</p>
                        <p>Please verify your email address to activate your account.</p>
                        <a href="${verificationURL}"
                           style="display:inline-block;padding:12px 24px;background:#e85d24;color:white;text-decoration:none;border-radius:6px;">
                           Verify My Email
                        </a>
                        <p>This verification link expires in 15 minutes.</p>
                        <p>If you did not create this account, please ignore this email.</p>
                    </div>
                `
            });
        } catch (emailError) {
            console.error("Verification Email Error:", emailError);

            await User.findByIdAndDelete(user._id);

            return res.status(500).json({
                success: false,
                message: "Unable to send verification email. Please try again."
            });
        }

        return res.status(201).json({
            success: true,
            message: "Account created! Please check your email to verify your account."
        });

    } catch (error) {
        console.error("Registration Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error during registration."
        });
    }
};

// Verify Email
const verifyEmail = async (req, res) => {
    try {
        const { token } = req.params;

        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const user = await User.findOne({
            emailVerificationToken: hashedToken,
            emailVerificationExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired verification link."
            });
        }

        user.isVerified = true;
        user.emailVerificationToken = null;
        user.emailVerificationExpires = null;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Email verified successfully! You can now sign in."
        });

    } catch (error) {
        console.error("Email Verification Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error during email verification."
        });
    }
};

// User Login
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please enter email and password."
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (!user.isVerified) {
            return res.status(403).json({
                success: false,
                message: "Please verify your email before signing in."
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );

        return res.status(200).json({
            success: true,
            message: "Login successful!",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error during login."
        });
    }
};

// Forgot Password
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Please enter your email address."
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            return res.status(200).json({
                success: true,
                message: "If an account exists, a reset link will be sent."
            });
        }

        const resetToken = crypto.randomBytes(32).toString("hex");

        user.resetPasswordToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

        await user.save();

        const frontendURL = process.env.FRONTEND_URL || "http://localhost:5173";
        const resetURL = `${frontendURL}/reset-password/${resetToken}`;

        try {
            await sendEmail({
                email: user.email,
                subject: "CRAVORA Password Reset",
                message: `
                    <h2>Reset Your Password</h2>
                    <p>Click below to reset your CRAVORA password.</p>
                    <a href="${resetURL}">Reset Password</a>
                    <p>This link expires in 15 minutes.</p>
                `
            });

            return res.status(200).json({
                success: true,
                message: "Password reset email sent successfully."
            });

        } catch (emailError) {
            console.error("Reset Email Error:", emailError);

            user.resetPasswordToken = null;
            user.resetPasswordExpires = null;
            await user.save();

            return res.status(500).json({
                success: false,
                message: "Unable to send password reset email."
            });
        }

    } catch (error) {
        console.error("Forgot Password Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
};

// Reset Password
const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        if (!password || password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired password reset link."
            });
        }

        user.password = await bcrypt.hash(password, 12);
        user.resetPasswordToken = null;
        user.resetPasswordExpires = null;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password reset successfully!"
        });

    } catch (error) {
        console.error("Reset Password Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while resetting password."
        });
    }
};

module.exports = {
    registerUser,
    verifyEmail,
    loginUser,
    forgotPassword,
    resetPassword
};
