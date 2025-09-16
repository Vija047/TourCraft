import axios from 'axios';
import { Tour, ToursResponse, TourResponse } from '../types/tour';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const tourService = {
    // Get all tours for authenticated user
    async getAllTours(): Promise<Tour[]> {
        try {
            const response = await axios.get<ToursResponse>(`${API_BASE_URL}/tours`);
            return response.data.data.tours;
        } catch (error) {
            console.error('Error fetching tours:', error);
            throw error;
        }
    },

    // Get single tour by ID
    async getTourById(id: string): Promise<Tour> {
        try {
            const response = await axios.get<TourResponse>(`${API_BASE_URL}/tours/${id}`);
            return response.data.data.tour;
        } catch (error) {
            console.error('Error fetching tour:', error);
            throw error;
        }
    },

    // Delete tour
    async deleteTour(id: string): Promise<void> {
        try {
            await axios.delete(`${API_BASE_URL}/tours/${id}`);
        } catch (error) {
            console.error('Error deleting tour:', error);
            throw error;
        }
    },

    // Create new tour
    async createTour(tourData: Partial<Tour>): Promise<Tour> {
        try {
            const response = await axios.post<TourResponse>(`${API_BASE_URL}/tours`, tourData);
            return response.data.data.tour;
        } catch (error) {
            console.error('Error creating tour:', error);
            throw error;
        }
    },

    // Update tour
    async updateTour(id: string, tourData: Partial<Tour>): Promise<Tour> {
        try {
            const response = await axios.put<TourResponse>(`${API_BASE_URL}/tours/${id}`, tourData);
            return response.data.data.tour;
        } catch (error) {
            console.error('Error updating tour:', error);
            throw error;
        }
    },
};