import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import { tourService } from '../services/tourService';
import { Tour } from '../types/tour';
import '../styles/dashboard.css';

const Dashboard: React.FC = () => {
    const [tours, setTours] = useState<Tour[]>([]);
    const [filteredTours, setFilteredTours] = useState<Tour[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'public' | 'draft'>('all');
    const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'title' | 'steps'>('newest');
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchTours();
    }, []);

    const filterTours = useCallback(() => {
        let filtered = tours;

        // Filter by search query
        if (searchQuery.trim()) {
            filtered = filtered.filter(tour =>
                tour.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                tour.description.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        // Filter by status
        if (statusFilter !== 'all') {
            filtered = filtered.filter(tour =>
                statusFilter === 'public' ? tour.isPublic : !tour.isPublic
            );
        }

        // Sort tours
        filtered = filtered.sort((a, b) => {
            switch (sortBy) {
                case 'newest':
                    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
                case 'oldest':
                    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
                case 'title':
                    return a.title.toLowerCase().localeCompare(b.title.toLowerCase());
                case 'steps':
                    return b.steps.length - a.steps.length;
                default:
                    return 0;
            }
        });

        setFilteredTours(filtered);
    }, [tours, searchQuery, statusFilter, sortBy]);

    useEffect(() => {
        filterTours();
    }, [filterTours]);

    const fetchTours = async () => {
        try {
            setLoading(true);
            setError(null);
            const toursData = await tourService.getAllTours();
            setTours(toursData);
            setFilteredTours(toursData);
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

    const handleDuplicateTour = async (tour: Tour) => {
        try {
            const duplicatedTour = {
                title: `${tour.title} (Copy)`,
                description: tour.description,
                steps: tour.steps.map(step => ({
                    ...step,
                    id: `${step.id}_copy_${Date.now()}`
                })),
                isPublic: false, // Always create as draft
                thumbnailUrl: tour.thumbnailUrl
            };

            const newTour = await tourService.createTour(duplicatedTour);
            setTours([newTour, ...tours]);
            toast.success('Tour duplicated successfully');
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Failed to duplicate tour');
        }
    };

    const handleCopyTourLink = async (tour: Tour) => {
        if (!tour.isPublic || !tour.publishedUrl) {
            toast.error('This tour is not published yet');
            return;
        }

        try {
            const publicUrl = `${window.location.origin}/tour/${tour.publishedUrl}`;
            await navigator.clipboard.writeText(publicUrl);
            toast.success('Tour link copied to clipboard!');
        } catch (err) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = `${window.location.origin}/tour/${tour.publishedUrl}`;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            toast.success('Tour link copied to clipboard!');
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const getGradientClass = (index: number) => {
        const gradients = [
            'tour-thumbnail-gradient-1',
            'tour-thumbnail-gradient-2',
            'tour-thumbnail-gradient-3',
            'tour-thumbnail-gradient-4',
            'tour-thumbnail-gradient-5'
        ];
        return gradients[index % gradients.length];
    };

    const createTourCard = (tour: Tour, index: number) => {
        return React.createElement('div', {
            key: tour._id,
            className: 'bg-white overflow-hidden shadow-tour-card rounded-lg tour-card'
        }, [
            // Thumbnail
            React.createElement('div', {
                key: 'thumbnail',
                className: `h-48 ${getGradientClass(index)} relative`
            }, [
                tour.thumbnailUrl ?
                    React.createElement('img', {
                        key: 'image',
                        src: tour.thumbnailUrl,
                        alt: tour.title,
                        className: 'w-full h-full object-cover'
                    }) :
                    React.createElement('div', {
                        key: 'placeholder',
                        className: 'w-full h-full flex items-center justify-center'
                    }, [
                        React.createElement('svg', {
                            key: 'icon',
                            className: 'h-16 w-16 text-white opacity-80',
                            fill: 'none',
                            viewBox: '0 0 24 24',
                            stroke: 'currentColor'
                        }, [
                            React.createElement('path', {
                                key: 'path',
                                strokeLinecap: 'round',
                                strokeLinejoin: 'round',
                                strokeWidth: 1,
                                d: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z'
                            })
                        ])
                    ]),
                // Status badge
                React.createElement('div', {
                    key: 'badge',
                    className: 'absolute top-3 right-3'
                }, [
                    React.createElement('span', {
                        key: 'span',
                        className: `status-badge inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${tour.isPublic ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                            }`
                    }, tour.isPublic ? 'Public' : 'Draft')
                ])
            ]),
            // Content
            React.createElement('div', {
                key: 'content',
                className: 'px-6 py-4'
            }, [
                React.createElement('h3', {
                    key: 'title',
                    className: 'text-lg font-medium text-gray-900 mb-2 line-clamp-1'
                }, tour.title),
                React.createElement('p', {
                    key: 'description',
                    className: 'text-sm text-gray-600 mb-4 line-clamp-2'
                }, tour.description),
                React.createElement('div', {
                    key: 'meta',
                    className: 'flex items-center justify-between text-sm text-gray-500 mb-4'
                }, [
                    React.createElement('span', { key: 'steps' }, `${tour.steps.length} steps`),
                    React.createElement('span', { key: 'date' }, `Created ${formatDate(tour.createdAt)}`)
                ]),
                // Actions
                React.createElement('div', {
                    key: 'actions',
                    className: 'flex space-x-2'
                }, [
                    React.createElement('button', {
                        key: 'view',
                        onClick: () => navigate(`/preview/${tour._id}`),
                        className: 'btn-focus flex-1 inline-flex justify-center items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50'
                    }, [
                        React.createElement('svg', {
                            key: 'icon',
                            className: 'w-4 h-4 mr-1.5',
                            fill: 'none',
                            stroke: 'currentColor',
                            viewBox: '0 0 24 24'
                        }, [
                            React.createElement('path', {
                                key: 'path1',
                                strokeLinecap: 'round',
                                strokeLinejoin: 'round',
                                strokeWidth: 2,
                                d: 'M15 12a3 3 0 11-6 0 3 3 0 016 0z'
                            }),
                            React.createElement('path', {
                                key: 'path2',
                                strokeLinecap: 'round',
                                strokeLinejoin: 'round',
                                strokeWidth: 2,
                                d: 'M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z'
                            })
                        ]),
                        'View'
                    ]),
                    React.createElement('button', {
                        key: 'edit',
                        onClick: () => navigate(`/editor/${tour._id}`),
                        className: 'btn-focus flex-1 inline-flex justify-center items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700'
                    }, [
                        React.createElement('svg', {
                            key: 'icon',
                            className: 'w-4 h-4 mr-1.5',
                            fill: 'none',
                            stroke: 'currentColor',
                            viewBox: '0 0 24 24'
                        }, [
                            React.createElement('path', {
                                key: 'path',
                                strokeLinecap: 'round',
                                strokeLinejoin: 'round',
                                strokeWidth: 2,
                                d: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z'
                            })
                        ]),
                        'Edit'
                    ]),
                    React.createElement('button', {
                        key: 'duplicate',
                        onClick: () => handleDuplicateTour(tour),
                        className: 'btn-focus inline-flex items-center px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50',
                        title: 'Duplicate tour'
                    }, [
                        React.createElement('svg', {
                            key: 'icon',
                            className: 'w-4 h-4',
                            fill: 'none',
                            stroke: 'currentColor',
                            viewBox: '0 0 24 24'
                        }, [
                            React.createElement('path', {
                                key: 'path',
                                strokeLinecap: 'round',
                                strokeLinejoin: 'round',
                                strokeWidth: 2,
                                d: 'M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z'
                            })
                        ])
                    ]),
                    // Share button (only for public tours)
                    tour.isPublic ? React.createElement('button', {
                        key: 'share',
                        onClick: () => handleCopyTourLink(tour),
                        className: 'btn-focus inline-flex items-center px-3 py-2 border border-green-300 text-sm font-medium rounded-md text-green-700 bg-green-50 hover:bg-green-100',
                        title: 'Copy public link'
                    }, [
                        React.createElement('svg', {
                            key: 'icon',
                            className: 'w-4 h-4',
                            fill: 'none',
                            stroke: 'currentColor',
                            viewBox: '0 0 24 24'
                        }, [
                            React.createElement('path', {
                                key: 'path',
                                strokeLinecap: 'round',
                                strokeLinejoin: 'round',
                                strokeWidth: 2,
                                d: 'M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z'
                            })
                        ])
                    ]) : null,
                    React.createElement('button', {
                        key: 'delete',
                        onClick: () => handleDeleteTour(tour._id, tour.title),
                        className: 'btn-focus inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200'
                    }, [
                        React.createElement('svg', {
                            key: 'icon',
                            className: 'w-4 h-4',
                            fill: 'none',
                            stroke: 'currentColor',
                            viewBox: '0 0 24 24'
                        }, [
                            React.createElement('path', {
                                key: 'path',
                                strokeLinecap: 'round',
                                strokeLinejoin: 'round',
                                strokeWidth: 2,
                                d: 'M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16'
                            })
                        ])
                    ])
                ])
            ])
        ]);
    };

    if (loading) {
        return React.createElement('div', {
            className: 'min-h-screen bg-gray-50 flex items-center justify-center'
        }, [
            React.createElement('div', {
                key: 'content',
                className: 'text-center'
            }, [
                React.createElement('div', {
                    key: 'spinner',
                    className: 'animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4'
                }),
                React.createElement('p', {
                    key: 'text',
                    className: 'text-gray-600'
                }, 'Loading your tours...')
            ])
        ]);
    }

    return React.createElement('div', {
        className: 'min-h-screen bg-gray-50'
    }, [
        React.createElement('div', {
            key: 'main',
            className: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8'
        }, [
            // Header
            React.createElement('div', {
                key: 'header',
                className: 'mb-8'
            }, [
                React.createElement('div', {
                    key: 'header-content',
                    className: 'sm:flex sm:items-center sm:justify-between'
                }, [
                    React.createElement('div', {
                        key: 'title-section'
                    }, [
                        React.createElement('h1', {
                            key: 'title',
                            className: 'text-3xl font-bold text-gray-900'
                        }, `Welcome back, ${user?.firstName}!`),
                        React.createElement('p', {
                            key: 'subtitle',
                            className: 'mt-2 text-gray-600'
                        }, 'Manage your interactive product tours')
                    ]),
                    React.createElement('div', {
                        key: 'button-section',
                        className: 'mt-4 sm:mt-0'
                    }, [
                        React.createElement(Link, {
                            key: 'create-button',
                            to: '/editor',
                            className: 'inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
                        }, [
                            React.createElement('svg', {
                                key: 'icon',
                                className: 'w-5 h-5 mr-2',
                                fill: 'none',
                                stroke: 'currentColor',
                                viewBox: '0 0 24 24'
                            }, [
                                React.createElement('path', {
                                    key: 'path',
                                    strokeLinecap: 'round',
                                    strokeLinejoin: 'round',
                                    strokeWidth: 2,
                                    d: 'M12 4v16m8-8H4'
                                })
                            ]),
                            'Create New Tour'
                        ])
                    ])
                ])
            ]),

            // Search and Filter Bar
            React.createElement('div', {
                key: 'search-filter',
                className: 'mb-6 bg-white shadow rounded-lg p-4'
            }, [
                React.createElement('div', {
                    key: 'search-filter-content',
                    className: 'flex flex-col sm:flex-row gap-4'
                }, [
                    // Search Input
                    React.createElement('div', {
                        key: 'search-section',
                        className: 'flex-1'
                    }, [
                        React.createElement('div', {
                            key: 'search-input-container',
                            className: 'relative'
                        }, [
                            React.createElement('div', {
                                key: 'search-icon',
                                className: 'absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none'
                            }, [
                                React.createElement('svg', {
                                    key: 'icon',
                                    className: 'h-5 w-5 text-gray-400',
                                    fill: 'none',
                                    viewBox: '0 0 24 24',
                                    stroke: 'currentColor'
                                }, [
                                    React.createElement('path', {
                                        key: 'path',
                                        strokeLinecap: 'round',
                                        strokeLinejoin: 'round',
                                        strokeWidth: 2,
                                        d: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z'
                                    })
                                ])
                            ]),
                            React.createElement('input', {
                                key: 'search-input',
                                type: 'text',
                                placeholder: 'Search tours by title or description...',
                                value: searchQuery,
                                onChange: (e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value),
                                className: 'block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500'
                            })
                        ])
                    ]),
                    // Filter Buttons
                    React.createElement('div', {
                        key: 'filter-section',
                        className: 'flex space-x-2'
                    }, [
                        React.createElement('button', {
                            key: 'all-filter',
                            onClick: () => setStatusFilter('all'),
                            className: `px-4 py-2 text-sm font-medium rounded-md ${statusFilter === 'all'
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`
                        }, 'All'),
                        React.createElement('button', {
                            key: 'public-filter',
                            onClick: () => setStatusFilter('public'),
                            className: `px-4 py-2 text-sm font-medium rounded-md ${statusFilter === 'public'
                                ? 'bg-green-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`
                        }, 'Public'),
                        React.createElement('button', {
                            key: 'draft-filter',
                            onClick: () => setStatusFilter('draft'),
                            className: `px-4 py-2 text-sm font-medium rounded-md ${statusFilter === 'draft'
                                ? 'bg-yellow-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`
                        }, 'Draft')
                    ]),
                    // Sort Dropdown
                    React.createElement('div', {
                        key: 'sort-section',
                        className: 'flex items-center space-x-2'
                    }, [
                        React.createElement('label', {
                            key: 'sort-label',
                            className: 'text-sm font-medium text-gray-700 whitespace-nowrap'
                        }, 'Sort by:'),
                        React.createElement('select', {
                            key: 'sort-select',
                            value: sortBy,
                            onChange: (e: React.ChangeEvent<HTMLSelectElement>) => setSortBy(e.target.value as any),
                            className: 'border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500'
                        }, [
                            React.createElement('option', { key: 'newest', value: 'newest' }, 'Newest First'),
                            React.createElement('option', { key: 'oldest', value: 'oldest' }, 'Oldest First'),
                            React.createElement('option', { key: 'title', value: 'title' }, 'Title A-Z'),
                            React.createElement('option', { key: 'steps', value: 'steps' }, 'Most Steps')
                        ])
                    ])
                ])
            ]),

            // Error State
            error ? React.createElement('div', {
                key: 'error',
                className: 'mb-6 bg-red-50 border border-red-200 rounded-md p-4'
            }, [
                React.createElement('div', {
                    key: 'error-content',
                    className: 'flex'
                }, [
                    React.createElement('div', {
                        key: 'error-icon',
                        className: 'flex-shrink-0'
                    }, [
                        React.createElement('svg', {
                            key: 'icon',
                            className: 'h-5 w-5 text-red-400',
                            viewBox: '0 0 20 20',
                            fill: 'currentColor'
                        }, [
                            React.createElement('path', {
                                key: 'path',
                                fillRule: 'evenodd',
                                d: 'M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z',
                                clipRule: 'evenodd'
                            })
                        ])
                    ]),
                    React.createElement('div', {
                        key: 'error-text',
                        className: 'ml-3'
                    }, [
                        React.createElement('h3', {
                            key: 'error-title',
                            className: 'text-sm font-medium text-red-800'
                        }, 'Error'),
                        React.createElement('p', {
                            key: 'error-message',
                            className: 'mt-1 text-sm text-red-700'
                        }, error)
                    ]),
                    React.createElement('div', {
                        key: 'error-button',
                        className: 'ml-auto pl-3'
                    }, [
                        React.createElement('button', {
                            key: 'retry',
                            onClick: fetchTours,
                            className: 'inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-red-700 bg-red-100 hover:bg-red-200'
                        }, 'Try Again')
                    ])
                ])
            ]) : null,

            // Results Counter (only show if there are tours)
            tours.length > 0 && !error ? React.createElement('div', {
                key: 'results-counter',
                className: 'mb-4 flex justify-between items-center'
            }, [
                React.createElement('h2', {
                    key: 'counter-text',
                    className: 'text-lg font-medium text-gray-900'
                }, `${filteredTours.length} tour${filteredTours.length !== 1 ? 's' : ''} found`),
                (searchQuery || statusFilter !== 'all') && filteredTours.length !== tours.length ?
                    React.createElement('span', {
                        key: 'total-count',
                        className: 'text-sm text-gray-500'
                    }, `of ${tours.length} total`) : null
            ]) : null,

            // Tours Grid or Empty State
            filteredTours.length === 0 && !error ?
                React.createElement('div', {
                    key: 'empty-state',
                    className: 'text-center py-12'
                }, [
                    React.createElement('svg', {
                        key: 'icon',
                        className: 'mx-auto h-12 w-12 text-gray-400',
                        fill: 'none',
                        viewBox: '0 0 24 24',
                        stroke: 'currentColor'
                    }, [
                        React.createElement('path', {
                            key: 'path',
                            strokeLinecap: 'round',
                            strokeLinejoin: 'round',
                            strokeWidth: 1,
                            d: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'
                        })
                    ]),
                    React.createElement('h3', {
                        key: 'title',
                        className: 'mt-2 text-sm font-medium text-gray-900'
                    }, searchQuery || statusFilter !== 'all' ? 'No matching tours found' : 'No tours yet'),
                    React.createElement('p', {
                        key: 'description',
                        className: 'mt-1 text-sm text-gray-500'
                    }, searchQuery || statusFilter !== 'all'
                        ? 'Try adjusting your search or filters to find more tours.'
                        : 'Get started by creating your first interactive product tour.'),
                    React.createElement('div', {
                        key: 'button-container',
                        className: 'mt-6'
                    }, [
                        searchQuery || statusFilter !== 'all' ?
                            React.createElement('button', {
                                key: 'clear-filters',
                                onClick: () => { setSearchQuery(''); setStatusFilter('all'); },
                                className: 'inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 mr-3'
                            }, 'Clear Filters') : null,
                        React.createElement(Link, {
                            key: 'create-first',
                            to: '/editor',
                            className: 'inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700'
                        }, [
                            React.createElement('svg', {
                                key: 'icon',
                                className: 'w-5 h-5 mr-2',
                                fill: 'none',
                                stroke: 'currentColor',
                                viewBox: '0 0 24 24'
                            }, [
                                React.createElement('path', {
                                    key: 'path',
                                    strokeLinecap: 'round',
                                    strokeLinejoin: 'round',
                                    strokeWidth: 2,
                                    d: 'M12 4v16m8-8H4'
                                })
                            ]),
                            searchQuery || statusFilter !== 'all' ? 'Create New Tour' : 'Create Your First Tour'
                        ])
                    ])
                ]) :
                React.createElement('div', {
                    key: 'tours-grid',
                    className: 'grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 tour-grid-xl'
                }, filteredTours.map((tour, index) => createTourCard(tour, index))),

            // Statistics
            tours.length > 0 ? React.createElement('div', {
                key: 'statistics',
                className: 'mt-12'
            }, [
                // Results summary
                (searchQuery || statusFilter !== 'all') && filteredTours.length !== tours.length ?
                    React.createElement('div', {
                        key: 'results-summary',
                        className: 'mb-4 text-sm text-gray-600'
                    }, `Showing ${filteredTours.length} of ${tours.length} tours`) : null,

                // Statistics cards
                React.createElement('div', {
                    key: 'stats-grid',
                    className: 'grid grid-cols-1 gap-5 sm:grid-cols-3'
                }, [
                    React.createElement('div', {
                        key: 'total-tours',
                        className: 'bg-white overflow-hidden shadow rounded-lg stats-card'
                    }, [
                        React.createElement('div', {
                            key: 'content',
                            className: 'p-5'
                        }, [
                            React.createElement('div', {
                                key: 'inner',
                                className: 'flex items-center'
                            }, [
                                React.createElement('div', {
                                    key: 'icon',
                                    className: 'flex-shrink-0'
                                }, [
                                    React.createElement('svg', {
                                        key: 'svg',
                                        className: 'h-6 w-6 text-gray-400',
                                        fill: 'none',
                                        viewBox: '0 0 24 24',
                                        stroke: 'currentColor'
                                    }, [
                                        React.createElement('path', {
                                            key: 'path',
                                            strokeLinecap: 'round',
                                            strokeLinejoin: 'round',
                                            strokeWidth: 2,
                                            d: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'
                                        })
                                    ])
                                ]),
                                React.createElement('div', {
                                    key: 'text',
                                    className: 'ml-5 w-0 flex-1'
                                }, [
                                    React.createElement('dl', {
                                        key: 'dl'
                                    }, [
                                        React.createElement('dt', {
                                            key: 'dt',
                                            className: 'text-sm font-medium text-gray-500 truncate'
                                        }, 'Total Tours'),
                                        React.createElement('dd', {
                                            key: 'dd',
                                            className: 'text-lg font-medium text-gray-900'
                                        }, tours.length)
                                    ])
                                ])
                            ])
                        ])
                    ]),
                    React.createElement('div', {
                        key: 'public-tours',
                        className: 'bg-white overflow-hidden shadow rounded-lg stats-card'
                    }, [
                        React.createElement('div', {
                            key: 'content',
                            className: 'p-5'
                        }, [
                            React.createElement('div', {
                                key: 'inner',
                                className: 'flex items-center'
                            }, [
                                React.createElement('div', {
                                    key: 'icon',
                                    className: 'flex-shrink-0'
                                }, [
                                    React.createElement('svg', {
                                        key: 'svg',
                                        className: 'h-6 w-6 text-gray-400',
                                        fill: 'none',
                                        viewBox: '0 0 24 24',
                                        stroke: 'currentColor'
                                    }, [
                                        React.createElement('path', {
                                            key: 'path',
                                            strokeLinecap: 'round',
                                            strokeLinejoin: 'round',
                                            strokeWidth: 2,
                                            d: 'M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
                                        })
                                    ])
                                ]),
                                React.createElement('div', {
                                    key: 'text',
                                    className: 'ml-5 w-0 flex-1'
                                }, [
                                    React.createElement('dl', {
                                        key: 'dl'
                                    }, [
                                        React.createElement('dt', {
                                            key: 'dt',
                                            className: 'text-sm font-medium text-gray-500 truncate'
                                        }, 'Public Tours'),
                                        React.createElement('dd', {
                                            key: 'dd',
                                            className: 'text-lg font-medium text-gray-900'
                                        }, tours.filter(tour => tour.isPublic).length)
                                    ])
                                ])
                            ])
                        ])
                    ]),
                    React.createElement('div', {
                        key: 'draft-tours',
                        className: 'bg-white overflow-hidden shadow rounded-lg stats-card'
                    }, [
                        React.createElement('div', {
                            key: 'content',
                            className: 'p-5'
                        }, [
                            React.createElement('div', {
                                key: 'inner',
                                className: 'flex items-center'
                            }, [
                                React.createElement('div', {
                                    key: 'icon',
                                    className: 'flex-shrink-0'
                                }, [
                                    React.createElement('svg', {
                                        key: 'svg',
                                        className: 'h-6 w-6 text-gray-400',
                                        fill: 'none',
                                        viewBox: '0 0 24 24',
                                        stroke: 'currentColor'
                                    }, [
                                        React.createElement('path', {
                                            key: 'path',
                                            strokeLinecap: 'round',
                                            strokeLinejoin: 'round',
                                            strokeWidth: 2,
                                            d: 'M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2'
                                        })
                                    ])
                                ]),
                                React.createElement('div', {
                                    key: 'text',
                                    className: 'ml-5 w-0 flex-1'
                                }, [
                                    React.createElement('dl', {
                                        key: 'dl'
                                    }, [
                                        React.createElement('dt', {
                                            key: 'dt',
                                            className: 'text-sm font-medium text-gray-500 truncate'
                                        }, 'Draft Tours'),
                                        React.createElement('dd', {
                                            key: 'dd',
                                            className: 'text-lg font-medium text-gray-900'
                                        }, tours.filter(tour => !tour.isPublic).length)
                                    ])
                                ])
                            ])
                        ])
                    ])
                ])
            ]) : null
        ])
    ]);
};

export default Dashboard;