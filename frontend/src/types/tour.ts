export interface TourStep {
    id: string;
    title: string;
    description: string;
    imageUrl?: string;
    annotations?: {
        id: string;
        x: number;
        y: number;
        text: string;
    }[];
    order: number;
}

export interface Tour {
    _id: string;
    title: string;
    description: string;
    steps: TourStep[];
    isPublic: boolean;
    publishedUrl?: string;
    thumbnailUrl?: string;
    userId: string;
    createdAt: string;
    updatedAt: string;
}

export interface ToursResponse {
    status: string;
    data: {
        tours: Tour[];
    };
}

export interface TourResponse {
    status: string;
    data: {
        tour: Tour;
    };
}