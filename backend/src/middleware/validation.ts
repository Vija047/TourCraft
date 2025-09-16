import { Request, Response, NextFunction } from 'express';
import Joi from 'joi';
import { AppError } from './errorHandler';

export const validate = (schema: Joi.ObjectSchema) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const { error } = schema.validate(req.body);

        if (error) {
            const errorMessage = error.details.map(detail => detail.message).join(', ');
            return next(new AppError(errorMessage, 400));
        }

        next();
    };
};

// Common validation schemas
export const schemas = {
    register: Joi.object({
        email: Joi.string().email().required(),
        password: Joi.string().min(6).required(),
        firstName: Joi.string().min(1).max(50).required(),
        lastName: Joi.string().min(1).max(50).required(),
    }),

    login: Joi.object({
        email: Joi.string().email().required(),
        password: Joi.string().required(),
    }),

    createTour: Joi.object({
        title: Joi.string().min(1).max(200).required(),
        description: Joi.string().required(),
        steps: Joi.array().items(
            Joi.object({
                id: Joi.string().required(),
                title: Joi.string().required(),
                description: Joi.string().required(),
                imageUrl: Joi.string().uri().optional(),
                annotations: Joi.array().items(
                    Joi.object({
                        x: Joi.number().required(),
                        y: Joi.number().required(),
                        text: Joi.string().required(),
                    })
                ).optional(),
                order: Joi.number().required(),
            })
        ).default([]),
        isPublic: Joi.boolean().default(false),
    }),

    updateTour: Joi.object({
        title: Joi.string().min(1).max(200).optional(),
        description: Joi.string().optional(),
        steps: Joi.array().items(
            Joi.object({
                id: Joi.string().required(),
                title: Joi.string().required(),
                description: Joi.string().required(),
                imageUrl: Joi.string().uri().optional(),
                annotations: Joi.array().items(
                    Joi.object({
                        x: Joi.number().required(),
                        y: Joi.number().required(),
                        text: Joi.string().required(),
                    })
                ).optional(),
                order: Joi.number().required(),
            })
        ).optional(),
        isPublic: Joi.boolean().optional(),
    }),
};