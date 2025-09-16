import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import { tourService } from '../services/tourService';
import { Tour } from '../types/tour';

const Dashboard: React.FC = () => {
    const [tours, setTours] = useState<Tour[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchTours();
    }, []);

    const fetchTours = async () => {
        try {
            setLoading(true);
            setError(null);
            const toursData = await tourService.getAllTours();
            setTours(toursData);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to fetch tours');
            toast.error('Failed to fetch tours');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteTour = async (tourId: string, tourTitle: string) => {
        if (!window.confirm(`Are you sure you want to delete "${tourTitle}"? This action cannot be undone.`)) {
            return;
        }

        try {
            await tourService.deleteTour(tourId);
            setTours(tours.filter(tour => tour._id !== tourId));
            toast.success('Tour deleted successfully');
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Failed to delete tour');
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className= "min-h-screen bg-gray-50 flex items-center justify-center" >
            <div className="text-center" >
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4" > </div>
                    < p className = "text-gray-600" > Loading your tours...</p>
                        </div>
                        </div>
        );
    }

return (
    <div className= "min-h-screen bg-gray-50" >
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" >
        {/* Header */ }
        < div className = "mb-8" >
            <div className="sm:flex sm:items-center sm:justify-between" >
                <div>
                <h1 className="text-3xl font-bold text-gray-900" >
                    Welcome back, { user?.firstName }!
                        </h1>
                        < p className = "mt-2 text-gray-600" >
                            Manage your interactive product tours
                                </p>
                                </div>
                                < div className = "mt-4 sm:mt-0" >
                                    <Link
                                to="/tour-editor"
className = "inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
    >
    <svg className="w-5 h-5 mr-2" fill = "none" stroke = "currentColor" viewBox = "0 0 24 24" >
        <path strokeLinecap="round" strokeLinejoin = "round" strokeWidth = { 2} d = "M12 4v16m8-8H4" />
            </svg>
                                Create New Tour
    </Link>
    </div>
    </div>
    </div>

{/* Error State */ }
{
    error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4" >
            <div className="flex" >
                <div className="flex-shrink-0" >
                    <svg className="h-5 w-5 text-red-400" viewBox = "0 0 20 20" fill = "currentColor" >
                        <path fillRule="evenodd" d = "M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule = "evenodd" />
                            </svg>
                            </div>
                            < div className = "ml-3" >
                                <h3 className="text-sm font-medium text-red-800" > Error </h3>
                                    < p className = "mt-1 text-sm text-red-700" > { error } </p>
                                        </div>
                                        < div className = "ml-auto pl-3" >
                                            <button
                                    onClick={ fetchTours }
    className = "inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-red-700 bg-red-100 hover:bg-red-200"
        >
        Try Again
            </button>
            </div>
            </div>
            </div>
                )
}

{/* Tours Grid */ }
{
    tours.length === 0 && !error ? (
        <div className= "text-center py-12" >
        <svg
                            className="mx-auto h-12 w-12 text-gray-400"
    fill = "none"
    viewBox = "0 0 24 24"
    stroke = "currentColor"
        >
        <path
                                strokeLinecap="round"
    strokeLinejoin = "round"
    strokeWidth = { 1}
    d = "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
        />
        </svg>
        < h3 className = "mt-2 text-sm font-medium text-gray-900" > No tours yet </h3>
            < p className = "mt-1 text-sm text-gray-500" >
                Get started by creating your first interactive product tour.
                        </p>
                    < div className = "mt-6" >
                        <Link
                                to="/tour-editor"
    className = "inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
        >
        <svg className="w-5 h-5 mr-2" fill = "none" stroke = "currentColor" viewBox = "0 0 24 24" >
            <path strokeLinecap="round" strokeLinejoin = "round" strokeWidth = { 2} d = "M12 4v16m8-8H4" />
                </svg>
                                Create Your First Tour
        </Link>
        </div>
        </div>
                ) : (
        <div className= "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" >
        {
            tours.map((tour) => (
                <TourCard
                                key= { tour._id }
                                tour = { tour }
                                onDelete = { handleDeleteTour }
                                onEdit = {(id) => navigate(`/tour-editor/${id}`)}
    onView = {(id) => navigate(`/tour-preview/${id}`)
}
formatDate = { formatDate }
    />
                        ))}
</div>
                )}

{/* Statistics */ }
{
    tours.length > 0 && (
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-3" >
            <div className="bg-white overflow-hidden shadow rounded-lg" >
                <div className="p-5" >
                    <div className="flex items-center" >
                        <div className="flex-shrink-0" >
                            <svg className="h-6 w-6 text-gray-400" fill = "none" viewBox = "0 0 24 24" stroke = "currentColor" >
                                <path strokeLinecap="round" strokeLinejoin = "round" strokeWidth = { 2} d = "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    </div>
                                    < div className = "ml-5 w-0 flex-1" >
                                        <dl>
                                        <dt className="text-sm font-medium text-gray-500 truncate" > Total Tours </dt>
                                            < dd className = "text-lg font-medium text-gray-900" > { tours.length } </dd>
                                                </dl>
                                                </div>
                                                </div>
                                                </div>
                                                </div>

                                                < div className = "bg-white overflow-hidden shadow rounded-lg" >
                                                    <div className="p-5" >
                                                        <div className="flex items-center" >
                                                            <div className="flex-shrink-0" >
                                                                <svg className="h-6 w-6 text-gray-400" fill = "none" viewBox = "0 0 24 24" stroke = "currentColor" >
                                                                    <path strokeLinecap="round" strokeLinejoin = "round" strokeWidth = { 2} d = "M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                                        </svg>
                                                                        </div>
                                                                        < div className = "ml-5 w-0 flex-1" >
                                                                            <dl>
                                                                            <dt className="text-sm font-medium text-gray-500 truncate" > Public Tours </dt>
                                                                                < dd className = "text-lg font-medium text-gray-900" >
                                                                                    { tours.filter(tour => tour.isPublic).length }
                                                                                    </dd>
                                                                                    </dl>
                                                                                    </div>
                                                                                    </div>
                                                                                    </div>
                                                                                    </div>

                                                                                    < div className = "bg-white overflow-hidden shadow rounded-lg" >
                                                                                        <div className="p-5" >
                                                                                            <div className="flex items-center" >
                                                                                                <div className="flex-shrink-0" >
                                                                                                    <svg className="h-6 w-6 text-gray-400" fill = "none" viewBox = "0 0 24 24" stroke = "currentColor" >
                                                                                                        <path strokeLinecap="round" strokeLinejoin = "round" strokeWidth = { 2} d = "M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                                                                                            </svg>
                                                                                                            </div>
                                                                                                            < div className = "ml-5 w-0 flex-1" >
                                                                                                                <dl>
                                                                                                                <dt className="text-sm font-medium text-gray-500 truncate" > Draft Tours </dt>
                                                                                                                    < dd className = "text-lg font-medium text-gray-900" >
                                                                                                                        { tours.filter(tour => !tour.isPublic).length }
                                                                                                                        </dd>
                                                                                                                        </dl>
                                                                                                                        </div>
                                                                                                                        </div>
                                                                                                                        </div>
                                                                                                                        </div>
                                                                                                                        </div>
                )
}
</div>
    </div>
    );
};

// Tour Card Component
interface TourCardProps {
    tour: Tour;
    onDelete: (id: string, title: string) => void;
    onEdit: (id: string) => void;
    onView: (id: string) => void;
    formatDate: (date: string) => string;
}

const TourCard: React.FC<TourCardProps> = ({ tour, onDelete, onEdit, onView, formatDate }) => {
    return (
        <div className= "bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition-shadow duration-200" >
        {/* Tour Thumbnail */ }
        < div className = "h-48 bg-gradient-to-br from-blue-400 to-purple-500 relative" >
        {
            tour.thumbnailUrl ? (
                <img
                        src= { tour.thumbnailUrl }
                        alt={ tour.title }
                        className="w-full h-full object-cover"
            />
                ) : (
    <div className= "w-full h-full flex items-center justify-center" >
    <svg
                            className="h-16 w-16 text-white opacity-80"
fill = "none"
viewBox = "0 0 24 24"
stroke = "currentColor"
    >
    <path
                                strokeLinecap="round"
strokeLinejoin = "round"
strokeWidth = { 1}
d = "M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
    />
    </svg>
    </div>
                )}

{/* Status Badge */ }
<div className="absolute top-3 right-3" >
    <span
                        className={
    `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${tour.isPublic
        ? 'bg-green-100 text-green-800'
        : 'bg-yellow-100 text-yellow-800'
    }`
}
                    >
    { tour.isPublic ? 'Public' : 'Draft' }
    </span>
    </div>
    </div>

{/* Tour Content */ }
<div className="px-6 py-4" >
    <h3 className="text-lg font-medium text-gray-900 mb-2 line-clamp-1" >
        { tour.title }
        </h3>
        < p className = "text-sm text-gray-600 mb-4 line-clamp-2" >
            { tour.description }
            </p>

            < div className = "flex items-center justify-between text-sm text-gray-500 mb-4" >
                <span>{ tour.steps.length } steps </span>
                    < span > Created { formatDate(tour.createdAt) } </span>
                        </div>

{/* Actions */ }
<div className="flex space-x-2" >
    <button
                        onClick={ () => onView(tour._id) }
className = "flex-1 inline-flex justify-center items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
    >
    <svg className="w-4 h-4 mr-1.5" fill = "none" stroke = "currentColor" viewBox = "0 0 24 24" >
        <path strokeLinecap="round" strokeLinejoin = "round" strokeWidth = { 2} d = "M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin = "round" strokeWidth = { 2} d = "M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
View
    </button>
    < button
onClick = {() => onEdit(tour._id)}
className = "flex-1 inline-flex justify-center items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
    >
    <svg className="w-4 h-4 mr-1.5" fill = "none" stroke = "currentColor" viewBox = "0 0 24 24" >
        <path strokeLinecap="round" strokeLinejoin = "round" strokeWidth = { 2} d = "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
Edit
    </button>
    < button
onClick = {() => onDelete(tour._id, tour.title)}
className = "inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200"
    >
    <svg className="w-4 h-4" fill = "none" stroke = "currentColor" viewBox = "0 0 24 24" >
        <path strokeLinecap="round" strokeLinejoin = "round" strokeWidth = { 2} d = "M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            </button>
            </div>
            </div>
            </div>
    );
};

export default Dashboard;