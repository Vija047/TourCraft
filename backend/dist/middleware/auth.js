"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = require("../models/User");
const errorHandler_1 = require("./errorHandler");
const authenticateToken = (0, errorHandler_1.catchAsync)(async (req, res, next) => {
    // Get token from header
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : null;
    if (!token) {
        return next(new errorHandler_1.AppError('Access denied. No token provided.', 401));
    }
    try {
        // Verify token
        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            return next(new errorHandler_1.AppError('JWT configuration error.', 500));
        }
        const decoded = jsonwebtoken_1.default.verify(token, jwtSecret);
        // Get user from database
        const user = await User_1.User.findById(decoded.userId);
        if (!user || !user.isActive) {
            return next(new errorHandler_1.AppError('User not found or inactive.', 401));
        }
        // Add user to request
        req.user = user;
        next();
    }
    catch (error) {
        return next(new errorHandler_1.AppError('Invalid token.', 401));
    }
});
exports.authenticateToken = authenticateToken;
//# sourceMappingURL=auth.js.map