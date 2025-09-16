import React from 'react';

const TourPreview: React.FC = () => {
    return React.createElement('div', {
        className: 'min-h-screen bg-gray-50 p-8'
    }, [
        React.createElement('h1', {
            key: 'title',
            className: 'text-3xl font-bold text-gray-900 mb-8'
        }, 'Tour Preview'),
        React.createElement('p', {
            key: 'description',
            className: 'text-gray-600'
        }, 'Tour preview functionality will be implemented here.')
    ]);
};

export default TourPreview;