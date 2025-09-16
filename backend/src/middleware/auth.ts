import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User, IUser } from '../models/User';
import { AppError, catchAsync } from './errorHandler';

interface AuthenticatedRequest extends Request {
    user?: IUser;
}

const authenticateToken = catchAsync(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    // Get token from header
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : null;

    if (!token) {
        return next(new AppError('Access denied. No token provided.', 401));
    }

    try {
        // Verify token
        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            return next(new AppError('JWT configuration error.', 500));
        }

        const decoded = jwt.verify(token, jwtSecret) as { userId: string };

        // Get user from database
        const user = await User.findById(decoded.userId);

        if (!user || !user.isActive) {
            return next(new AppError('User not found or inactive.', 401));
        }

        // Add user to request
        req.user = user;
        next();
    } catch (error) {
        return next(new AppError('Invalid token.', 401));
    }
});

export { authenticateToken, AuthenticatedRequest };