"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const uuid_1 = require("uuid");
const Tour_1 = require("../models/Tour");
const errorHandler_1 = require("../middleware/errorHandler");
const auth_1 = require("../middleware/auth");
const validation_1 = require("../middleware/validation");
const router = express_1.default.Router();
// Get all tours for authenticated user
router.get('/', auth_1.authenticateToken, (0, errorHandler_1.catchAsync)(async (req, res) => {
    const tours = await Tour_1.Tour.find({ userId: req.user._id })
        .sort({ createdAt: -1 });
    res.json({
        status: 'success',
        data: { tours },
    });
}));
// Get single tour
router.get('/:id', auth_1.authenticateToken, (0, errorHandler_1.catchAsync)(async (req, res, next) => {
    const tour = await Tour_1.Tour.findOne({
        _id: req.params.id,
        userId: req.user._id
    });
    if (!tour) {
        return next(new errorHandler_1.AppError('Tour not found', 404));
    }
    res.json({
        status: 'success',
        data: { tour },
    });
}));
// Get public tour by URL
router.get('/public/:publishedUrl', (0, errorHandler_1.catchAsync)(async (req, res, next) => {
    const tour = await Tour_1.Tour.findOne({
        publishedUrl: req.params.publishedUrl,
        isPublic: true
    }).populate('userId', 'firstName lastName');
    if (!tour) {
        return next(new errorHandler_1.AppError('Tour not found', 404));
    }
    res.json({
        status: 'success',
        data: { tour },
    });
}));
// Create new tour
router.post('/', auth_1.authenticateToken, (0, validation_1.validate)(validation_1.schemas.createTour), (0, errorHandler_1.catchAsync)(async (req, res) => {
    const { title, description, steps, isPublic } = req.body;
    const tour = await Tour_1.Tour.create({
        title,
        description,
        steps,
        isPublic,
        userId: req.user._id,
        publishedUrl: isPublic ? (0, uuid_1.v4)() : undefined,
    });
    res.status(201).json({
        status: 'success',
        message: 'Tour created successfully',
        data: { tour },
    });
}));
// Update tour
router.put('/:id', auth_1.authenticateToken, (0, validation_1.validate)(validation_1.schemas.updateTour), (0, errorHandler_1.catchAsync)(async (req, res, next) => {
    const { title, description, steps, isPublic } = req.body;
    const tour = await Tour_1.Tour.findOne({
        _id: req.params.id,
        userId: req.user._id
    });
    if (!tour) {
        return next(new errorHandler_1.AppError('Tour not found', 404));
    }
    // Update fields
    if (title !== undefined)
        tour.title = title;
    if (description !== undefined)
        tour.description = description;
    if (steps !== undefined)
        tour.steps = steps;
    if (isPublic !== undefined) {
        tour.isPublic = isPublic;
        if (isPublic && !tour.publishedUrl) {
            tour.publishedUrl = (0, uuid_1.v4)();
        }
        else if (!isPublic) {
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
router.delete('/:id', auth_1.authenticateToken, (0, errorHandler_1.catchAsync)(async (req, res, next) => {
    const tour = await Tour_1.Tour.findOne({
        _id: req.params.id,
        userId: req.user._id
    });
    if (!tour) {
        return next(new errorHandler_1.AppError('Tour not found', 404));
    }
    await Tour_1.Tour.findByIdAndDelete(tour._id);
    res.json({
        status: 'success',
        message: 'Tour deleted successfully',
    });
}));
// Publish/unpublish tour
router.patch('/:id/publish', auth_1.authenticateToken, (0, errorHandler_1.catchAsync)(async (req, res, next) => {
    const { isPublic } = req.body;
    const tour = await Tour_1.Tour.findOne({
        _id: req.params.id,
        userId: req.user._id
    });
    if (!tour) {
        return next(new errorHandler_1.AppError('Tour not found', 404));
    }
    tour.isPublic = isPublic;
    if (isPublic && !tour.publishedUrl) {
        tour.publishedUrl = (0, uuid_1.v4)();
    }
    else if (!isPublic) {
        tour.publishedUrl = undefined;
    }
    await tour.save();
    res.json({
        status: 'success',
        message: `Tour ${isPublic ? 'published' : 'unpublished'} successfully`,
        data: { tour },
    });
}));
exports.default = router;
//# sourceMappingURL=tours.js.map