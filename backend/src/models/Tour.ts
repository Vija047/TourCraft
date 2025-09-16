import { Schema, model, Document, Types } from 'mongoose';

export interface TourStep {
    id: string;
    title: string;
    description: string;
    imageUrl?: string;
    annotations?: {
        x: number;
        y: number;
        text: string;
    }[];
    order: number;
}

export interface ITour extends Document {
    title: string;
    description: string;
    steps: TourStep[];
    isPublic: boolean;
    publishedUrl?: string;
    thumbnailUrl?: string;
    userId: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const tourStepSchema = new Schema({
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

const tourSchema = new Schema<ITour>(
    {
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
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'User ID is required']
        }
    },
    {
        timestamps: true
    }
);

// Index for better query performance
tourSchema.index({ userId: 1 });
tourSchema.index({ isPublic: 1 });

export const Tour = model<ITour>('Tour', tourSchema);