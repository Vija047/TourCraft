import express, { Request, Response, NextFunction } from 'express';
import { User } from '../models/User';
import { Tour } from '../models/Tour';
import { AppError, catchAsync } from '../middleware/errorHandler';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';

const router = express.Router();

// Get user profile with stats
router.get('/profile', authenticateToken, catchAsync(async (req: AuthenticatedRequest, res: Response) => {
    const user = req.user!;

    // Get user stats
    const totalTours = await Tour.countDocuments({ userId: user._id });
    const publicTours = await Tour.countDocuments({ userId: user._id, isPublic: true });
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
router.put('/profile', authenticateToken, catchAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { firstName, lastName } = req.body;
    const user = req.user!;

    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;

    await user.save();

    res.json({
        status: 'success',
        message: 'Profile updated successfully',
        data: { user },
    });
}));

// Get user dashboard data
router.get('/dashboard', authenticateToken, catchAsync(async (req: AuthenticatedRequest, res: Response) => {
    const user = req.user!;

    // Get recent tours
    const recentTours = await Tour.find({ userId: user._id })
        .limit(5)
        .sort({ updatedAt: -1 });

    // Get analytics (mocked for now)
    const analytics = {
        totalViews: Math.floor(Math.random() * 1000) + 100,
        thisWeekViews: Math.floor(Math.random() * 100) + 10,
        totalTours: await Tour.countDocuments({ userId: user._id }),
        publicTours: await Tour.countDocuments({ userId: user._id, isPublic: true }),
    };

    res.json({
        status: 'success',
        data: {
            recentTours,
            analytics,
        },
    });
}));

export default router;