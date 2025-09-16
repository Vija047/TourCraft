import express, { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Tour } from '../models/Tour';
import { User } from '../models/User';
import { AppError, catchAsync } from '../middleware/errorHandler';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';
import { validate, schemas } from '../middleware/validation';

const router = express.Router();

// Get all tours for authenticated user
router.get('/', authenticateToken, catchAsync(async (req: AuthenticatedRequest, res: Response) => {
    const tours = await Tour.find({ userId: req.user!._id })
        .sort({ createdAt: -1 });

    res.json({
        status: 'success',
        data: { tours },
    });
}));

// Get single tour
router.get('/:id', authenticateToken, catchAsync(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const tour = await Tour.findOne({
        _id: req.params.id,
        userId: req.user!._id
    });

    if (!tour) {
        return next(new AppError('Tour not found', 404));
    }

    res.json({
        status: 'success',
        data: { tour },
    });
}));

// Get public tour by URL
router.get('/public/:publishedUrl', catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const tour = await Tour.findOne({
        publishedUrl: req.params.publishedUrl,
        isPublic: true
    }).populate('userId', 'firstName lastName');

    if (!tour) {
        return next(new AppError('Tour not found', 404));
    }

    res.json({
        status: 'success',
        data: { tour },
    });
}));

// Create new tour
router.post('/', authenticateToken, validate(schemas.createTour), catchAsync(async (req: AuthenticatedRequest, res: Response) => {
    const { title, description, steps, isPublic } = req.body;

    const tour = await Tour.create({
        title,
        description,
        steps,
        isPublic,
        userId: req.user!._id,
        publishedUrl: isPublic ? uuidv4() : undefined,
    });

    res.status(201).json({
        status: 'success',
        message: 'Tour created successfully',
        data: { tour },
    });
}));

// Update tour
router.put('/:id', authenticateToken, validate(schemas.updateTour), catchAsync(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { title, description, steps, isPublic } = req.body;

    const tour = await Tour.findOne({
        _id: req.params.id,
        userId: req.user!._id
    });

    if (!tour) {
        return next(new AppError('Tour not found', 404));
    }

    // Update fields
    if (title !== undefined) tour.title = title;
    if (description !== undefined) tour.description = description;
    if (steps !== undefined) tour.steps = steps;
    if (isPublic !== undefined) {
        tour.isPublic = isPublic;
        if (isPublic && !tour.publishedUrl) {
            tour.publishedUrl = uuidv4();
        } else if (!isPublic) {
            tour.publishedUrl = undefined;
        }
    }

    await tour.save();

    res.json({
        status: 'success',
        message: 'Tour updated successfully',
        data: { tour },
    });
}));

// Delete tour
router.delete('/:id', authenticateToken, catchAsync(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const tour = await Tour.findOne({
        _id: req.params.id,
        userId: req.user!._id
    });

    if (!tour) {
        return next(new AppError('Tour not found', 404));
    }

    await Tour.findByIdAndDelete(tour._id);

    res.json({
        status: 'success',
        message: 'Tour deleted successfully',
    });
}));

// Publish/unpublish tour
router.patch('/:id/publish', authenticateToken, catchAsync(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const { isPublic } = req.body;

    const tour = await Tour.findOne({
        _id: req.params.id,
        userId: req.user!._id
    });

    if (!tour) {
        return next(new AppError('Tour not found', 404));
    }

    tour.isPublic = isPublic;
    if (isPublic && !tour.publishedUrl) {
        tour.publishedUrl = uuidv4();
    } else if (!isPublic) {
        tour.publishedUrl = undefined;
    }

    await tour.save();

    res.json({
        status: 'success',
        message: `Tour ${isPublic ? 'published' : 'unpublished'} successfully`,
        data: { tour },
    });
}));

export default router;