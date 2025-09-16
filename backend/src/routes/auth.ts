import express, { Request, Response, NextFunction } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import { User, IUser } from '../models/User';
import { AppError, catchAsync } from '../middleware/errorHandler';
import { validate, schemas } from '../middleware/validation';

const router = express.Router();

// Generate JWT token
const generateToken = (userId: string): string => {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
        throw new Error('JWT_SECRET environment variable is not set');
    }

    return jwt.sign({ userId }, jwtSecret);
};

// Register
router.post('/register', validate(schemas.register), catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { email, password, firstName, lastName } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
        return next(new AppError('User with this email already exists', 400));
    }

    // Create user
    const user = await User.create({
        email,
        password,
        firstName,
        lastName,
    }) as IUser;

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
router.post('/login', validate(schemas.login), catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body;

    // Find user and include password for comparison
    const user = await User.findOne({ email, isActive: true }).select('+password') as IUser | null;
    if (!user) {
        return next(new AppError('Invalid credentials', 401));
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
        return next(new AppError('Invalid credentials', 401));
    }

    // Generate token
    const token = generateToken(user._id.toString());

    // Remove password from response
    user.password = undefined as any;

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
router.get('/me', catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    // This would typically use the auth middleware
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : null;

    if (!token) {
        return next(new AppError('Access denied. No token provided.', 401));
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
        const user = await User.findById(decoded.userId);

        if (!user || !user.isActive) {
            return next(new AppError('User not found or inactive.', 401));
        }

        res.json({
            status: 'success',
            data: { user },
        });
    } catch (error) {
        return next(new AppError('Invalid token.', 401));
    }
}));

export default router;