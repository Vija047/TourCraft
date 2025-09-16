"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = require("../models/User");
const errorHandler_1 = require("../middleware/errorHandler");
const validation_1 = require("../middleware/validation");
const router = express_1.default.Router();
// Generate JWT token
const generateToken = (userId) => {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
        throw new Error('JWT_SECRET environment variable is not set');
    }
    return jsonwebtoken_1.default.sign({ userId }, jwtSecret);
};
// Register
router.post('/register', (0, validation_1.validate)(validation_1.schemas.register), (0, errorHandler_1.catchAsync)(async (req, res, next) => {
    const { email, password, firstName, lastName } = req.body;
    // Check if user already exists
    const existingUser = await User_1.User.findOne({ email });
    if (existingUser) {
        return next(new errorHandler_1.AppError('User with this email already exists', 400));
    }
    // Create user
    const user = await User_1.User.create({
        email,
        password,
        firstName,
        lastName,
    });
    // Generate token
    const token = generateToken(user._id.toString());
    res.status(201).json({
        status: 'success',
        message: 'User registered successfully',
        data: {
            user,
            token,
        },
    });
}));
// Login
router.post('/login', (0, validation_1.validate)(validation_1.schemas.login), (0, errorHandler_1.catchAsync)(async (req, res, next) => {
    const { email, password } = req.body;
    // Find user and include password for comparison
    const user = await User_1.User.findOne({ email, isActive: true }).select('+password');
    if (!user) {
        return next(new errorHandler_1.AppError('Invalid credentials', 401));
    }
    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
        return next(new errorHandler_1.AppError('Invalid credentials', 401));
    }
    // Generate token
    const token = generateToken(user._id.toString());
    // Remove password from response
    user.password = undefined;
    res.json({
        status: 'success',
        message: 'Login successful',
        data: {
            user,
            token,
        },
    });
}));
// Get current user profile
router.get('/me', (0, errorHandler_1.catchAsync)(async (req, res, next) => {
    // This would typically use the auth middleware
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : null;
    if (!token) {
        return next(new errorHandler_1.AppError('Access denied. No token provided.', 401));
    }
    try {
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET);
        const user = await User_1.User.findById(decoded.userId);
        if (!user || !user.isActive) {
            return next(new errorHandler_1.AppError('User not found or inactive.', 401));
        }
        res.json({
            status: 'success',
            data: { user },
        });
    }
    catch (error) {
        return next(new errorHandler_1.AppError('Invalid token.', 401));
    }
}));
exports.default = router;
//# sourceMappingURL=auth.js.map