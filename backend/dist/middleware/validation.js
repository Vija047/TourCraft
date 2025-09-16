"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.schemas = exports.validate = void 0;
const joi_1 = __importDefault(require("joi"));
const errorHandler_1 = require("./errorHandler");
const validate = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.body);
        if (error) {
            const errorMessage = error.details.map(detail => detail.message).join(', ');
            return next(new errorHandler_1.AppError(errorMessage, 400));
        }
        next();
    };
};
exports.validate = validate;
// Common validation schemas
exports.schemas = {
    register: joi_1.default.object({
        email: joi_1.default.string().email().required(),
        password: joi_1.default.string().min(6).required(),
        firstName: joi_1.default.string().min(1).max(50).required(),
        lastName: joi_1.default.string().min(1).max(50).required(),
    }),
    login: joi_1.default.object({
        email: joi_1.default.string().email().required(),
        password: joi_1.default.string().required(),
    }),
    createTour: joi_1.default.object({
        title: joi_1.default.string().min(1).max(200).required(),
        description: joi_1.default.string().required(),
        steps: joi_1.default.array().items(joi_1.default.object({
            id: joi_1.default.string().required(),
            title: joi_1.default.string().required(),
            description: joi_1.default.string().required(),
            imageUrl: joi_1.default.string().uri().optional(),
            annotations: joi_1.default.array().items(joi_1.default.object({
                x: joi_1.default.number().required(),
                y: joi_1.default.number().required(),
                text: joi_1.default.string().required(),
            })).optional(),
            order: joi_1.default.number().required(),
        })).default([]),
        isPublic: joi_1.default.boolean().default(false),
    }),
    updateTour: joi_1.default.object({
        title: joi_1.default.string().min(1).max(200).optional(),
        description: joi_1.default.string().optional(),
        steps: joi_1.default.array().items(joi_1.default.object({
            id: joi_1.default.string().required(),
            title: joi_1.default.string().required(),
            description: joi_1.default.string().required(),
            imageUrl: joi_1.default.string().uri().optional(),
            annotations: joi_1.default.array().items(joi_1.default.object({
                x: joi_1.default.number().required(),
                y: joi_1.default.number().required(),
                text: joi_1.default.string().required(),
            })).optional(),
            order: joi_1.default.number().required(),
        })).optional(),
        isPublic: joi_1.default.boolean().optional(),
    }),
};
//# sourceMappingURL=validation.js.map