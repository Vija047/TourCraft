import { Document, Types } from 'mongoose';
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
export declare const Tour: import("mongoose").Model<ITour, {}, {}, {}, Document<unknown, {}, ITour, {}, {}> & ITour & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
//# sourceMappingURL=Tour.d.ts.map