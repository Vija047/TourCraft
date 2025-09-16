"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const Tour_1 = require("../models/Tour");
const errorHandler_1 = require("../middleware/errorHandler");
const auth_1 = require("../middleware/auth");
const router = express_1.default.Router();
// Get user profile with stats
router.get('/profile', auth_1.authenticateToken, (0, errorHandler_1.catchAsync)(async (req, res) => {
    const user = req.user;
    // Get user stats
    const totalTours = await Tour_1.Tour.countDocuments({ userId: user._id });
    const publicTours = await Tour_1.Tour.countDocuments({ userId: user._id, isPublic: true });
    const privateTours = totalTours - publicTours;
    res.json({
        status: 'success',
        data: {
            user,
            stats: {
                totalTours,
                publicTours,
                privateTours,
            },
        },
    });
}));
// Update user profile
router.put('/profile', auth_1.authenticateToken, (0, errorHandler_1.catchAsync)(async (req, res) => {
    const { firstName, lastName } = req.body;
    const user = req.user;
    if (firstName)
        user.firstName = firstName;
    if (lastName)
        user.lastName = lastName;
    await user.save();
    res.json({
        status: 'success',
        message: 'Profile updated successfully',
        data: { user },
    });
}));
// Get user dashboard data
router.get('/dashboard', auth_1.authenticateToken, (0, errorHandler_1.catchAsync)(async (req, res) => {
    const user = req.user;
    // Get recent tours
    const recentTours = await Tour_1.Tour.find({ userId: user._id })
        .limit(5)
        .sort({ updatedAt: -1 });
    // Get analytics (mocked for now)
    const analytics = {
        totalViews: Math.floor(Math.random() * 1000) + 100,
        thisWeekViews: Math.floor(Math.random() * 100) + 10,
        totalTours: await Tour_1.Tour.countDocuments({ userId: user._id }),
        publicTours: await Tour_1.Tour.countDocuments({ userId: user._id, isPublic: true }),
    };
    res.json({
        status: 'success',
        data: {
            recentTours,
            analytics,
        },
    });
}));
exports.default = router;
//# sourceMappingURL=users.js.map