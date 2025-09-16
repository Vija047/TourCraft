"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Tour = void 0;
const mongoose_1 = require("mongoose");
const tourStepSchema = new mongoose_1.Schema({
    id: {
        type: String,
        required: true
    },
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    imageUrl: {
        type: String,
        required: false
    },
    annotations: [{
            x: {
                type: Number,
                required: true
            },
            y: {
                type: Number,
                required: true
            },
            text: {
                type: String,
                required: true
            }
        }],
    order: {
        type: Number,
        required: true
    }
});
const tourSchema = new mongoose_1.Schema({
    title: {
        type: String,
        required: [true, 'Title is required'],
        minlength: [1, 'Title cannot be empty'],
        maxlength: [200, 'Title cannot exceed 200 characters'],
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Description is required'],
        trim: true
    },
    steps: {
        type: [tourStepSchema],
        default: []
    },
    isPublic: {
        type: Boolean,
        default: false
    },
    publishedUrl: {
        type: String,
        sparse: true // Allows multiple null values while maintaining uniqueness for non-null values
    },
    thumbnailUrl: {
        type: String,
        required: false
    },
    userId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User ID is required']
    }
}, {
    timestamps: true
});
// Index for better query performance
tourSchema.index({ userId: 1 });
tourSchema.index({ isPublic: 1 });
exports.Tour = (0, mongoose_1.model)('Tour', tourSchema);
//# sourceMappingURL=Tour.js.map