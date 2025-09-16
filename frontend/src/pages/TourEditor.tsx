import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { TourStep, Tour } from '../types/tour';
import { tourService } from '../services/tourService';
import toast from 'react-hot-toast';

interface Annotation {
    id: string;
    x: number;
    y: number;
    text: string;
}

interface EditingStep extends TourStep {
    annotations?: Annotation[];
}

const TourEditor: React.FC = () => {
    const navigate = useNavigate();
    const { id: tourId } = useParams<{ id: string }>();

    const [tour, setTour] = useState<Partial<Tour>>({
        title: '',
        description: '',
        steps: [],
        isPublic: false
    });

    const [editingStep, setEditingStep] = useState<EditingStep | null>(null);
    const [isPreviewMode, setIsPreviewMode] = useState(false);
    const [previewStepIndex, setPreviewStepIndex] = useState(0);
    const [isRecording, setIsRecording] = useState(false);
    const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
    const [recordedChunks, setRecordedChunks] = useState<Blob[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);

    // Load existing tour if editing
    useEffect(() => {
        const loadTourData = async (id: string) => {
            try {
                setIsLoading(true);
                const tourData = await tourService.getTourById(id);
                setTour(tourData);
                toast.success('Tour loaded successfully');
            } catch (error) {
                console.error('Error loading tour:', error);
                toast.error('Failed to load tour');
                navigate('/dashboard');
            } finally {
                setIsLoading(false);
            }
        };

        if (tourId && tourId !== 'new') {
            loadTourData(tourId);
        }
    }, [tourId, navigate]);

    const saveTour = async () => {
        if (!tour.title?.trim()) {
            toast.error('Please enter a tour title');
            return;
        }

        if (!tour.steps?.length) {
            toast.error('Please add at least one step');
            return;
        }

        try {
            setIsSaving(true);
            let savedTour: Tour;

            if (tourId && tourId !== 'new') {
                // Update existing tour
                savedTour = await tourService.updateTour(tourId, tour);
                toast.success('Tour updated successfully');
            } else {
                // Create new tour
                savedTour = await tourService.createTour(tour);
                toast.success('Tour created successfully');
                navigate(`/editor/${savedTour._id}`);
            }

            setTour(savedTour);
        } catch (error) {
            console.error('Error saving tour:', error);
            toast.error('Failed to save tour');
        } finally {
            setIsSaving(false);
        }
    };

    // Image upload functionality
    const handleImageUpload = useCallback((file: File, stepIndex?: number) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const imageUrl = e.target?.result as string;
            if (stepIndex !== undefined) {
                // Update existing step
                const newSteps = [...(tour.steps || [])];
                newSteps[stepIndex] = { ...newSteps[stepIndex], imageUrl };
                setTour(prev => ({ ...prev, steps: newSteps }));
            } else if (editingStep) {
                // Update editing step
                setEditingStep(prev => prev ? { ...prev, imageUrl } : null);
            }
        };
        reader.readAsDataURL(file);
    }, [tour.steps, editingStep]);

    // Drag and drop handlers
    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
    }, []);

    const handleDrop = useCallback((e: React.DragEvent, stepIndex?: number) => {
        e.preventDefault();
        const files = Array.from(e.dataTransfer.files);
        const imageFile = files.find(file => file.type.startsWith('image/'));
        if (imageFile) {
            handleImageUpload(imageFile, stepIndex);
        }
    }, [handleImageUpload]);

    // Step management
    const addNewStep = () => {
        const newStep: EditingStep = {
            id: `step-${Date.now()}`,
            title: '',
            description: '',
            order: (tour.steps?.length || 0) + 1,
            annotations: []
        };
        setEditingStep(newStep);
    };

    const saveStep = () => {
        if (!editingStep) return;

        if (!editingStep.title.trim()) {
            toast.error('Please enter a step title');
            return;
        }

        if (!editingStep.description.trim()) {
            toast.error('Please enter a step description');
            return;
        }

        const newSteps = [...(tour.steps || [])];
        const existingIndex = newSteps.findIndex(s => s.id === editingStep.id);

        if (existingIndex >= 0) {
            newSteps[existingIndex] = editingStep;
        } else {
            newSteps.push(editingStep);
        }

        setTour(prev => ({ ...prev, steps: newSteps }));
        setEditingStep(null);
        toast.success('Step saved successfully');
    };

    const editStep = (step: TourStep) => {
        setEditingStep({ ...step, annotations: step.annotations || [] });
    };

    const deleteStep = (stepId: string) => {
        const newSteps = (tour.steps || []).filter(s => s.id !== stepId);
        setTour(prev => ({ ...prev, steps: newSteps }));
        toast.success('Step deleted successfully');
    };

    // Annotation functionality
    const addAnnotation = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
        if (!editingStep || !editingStep.imageUrl) return;

        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;

        const newAnnotation: Annotation = {
            id: `annotation-${Date.now()}`,
            x,
            y,
            text: 'Click to edit'
        };

        setEditingStep(prev => prev ? {
            ...prev,
            annotations: [...(prev.annotations || []), newAnnotation]
        } : null);
    }, [editingStep]);

    const updateAnnotation = (annotationId: string, text: string) => {
        setEditingStep(prev => prev ? {
            ...prev,
            annotations: (prev.annotations || []).map(ann =>
                ann.id === annotationId ? { ...ann, text } : ann
            )
        } : null);
    };

    const deleteAnnotation = (annotationId: string) => {
        setEditingStep(prev => prev ? {
            ...prev,
            annotations: (prev.annotations || []).filter(ann => ann.id !== annotationId)
        } : null);
    };

    // Screen recording functionality
    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getDisplayMedia({
                video: true,
                audio: false
            });

            const recorder = new MediaRecorder(stream);
            const chunks: Blob[] = [];

            recorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunks.push(e.data);
                }
            };

            recorder.onstop = () => {
                const blob = new Blob(chunks, { type: 'video/webm' });
                const url = URL.createObjectURL(blob);
                if (videoRef.current) {
                    videoRef.current.src = url;
                }
                setRecordedChunks(chunks);
            };

            recorder.start();
            setMediaRecorder(recorder);
            setIsRecording(true);
            toast.success('Recording started');
        } catch (err) {
            console.error('Error starting recording:', err);
            toast.error('Failed to start recording');
        }
    };

    const stopRecording = () => {
        if (mediaRecorder) {
            mediaRecorder.stop();
            setIsRecording(false);
            toast.success('Recording stopped');
        }
    };

    // Convert recording to steps
    const convertRecordingToSteps = () => {
        if (!videoRef.current) return;

        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Capture frames at intervals to create steps
        const captureFrame = (time: number) => {
            video.currentTime = time;
            video.onseeked = () => {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                ctx.drawImage(video, 0, 0);

                const imageUrl = canvas.toDataURL('image/png');
                const newStep: EditingStep = {
                    id: `step-${Date.now()}-${time}`,
                    title: `Step at ${time}s`,
                    description: 'Auto-generated from recording',
                    imageUrl,
                    order: (tour.steps?.length || 0) + 1,
                    annotations: []
                };

                setTour(prev => ({
                    ...prev,
                    steps: [...(prev.steps || []), newStep]
                }));
            };
        };

        // Capture frames every 5 seconds
        const duration = video.duration;
        for (let i = 0; i < duration; i += 5) {
            setTimeout(() => captureFrame(i), i * 100);
        }
        toast.success('Recording converted to steps');
    };

    // Preview mode functionality
    const nextPreviewStep = () => {
        setPreviewStepIndex(prev =>
            prev < (tour.steps?.length || 1) - 1 ? prev + 1 : 0
        );
    };

    const prevPreviewStep = () => {
        setPreviewStepIndex(prev =>
            prev > 0 ? prev - 1 : (tour.steps?.length || 1) - 1
        );
    };

    // Placeholder image generator
    const generatePlaceholder = (width: number = 600, height: number = 400) => {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return '';

        // Create gradient background
        const gradient = ctx.createLinearGradient(0, 0, width, height);
        gradient.addColorStop(0, '#f3f4f6');
        gradient.addColorStop(1, '#e5e7eb');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);

        // Add placeholder text
        ctx.fillStyle = '#6b7280';
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Screenshot Placeholder', width / 2, height / 2 - 10);
        ctx.font = '16px Arial';
        ctx.fillText(`${width}x${height}`, width / 2, height / 2 + 20);

        return canvas.toDataURL('image/png');
    };

    if (isLoading) {
        return (
            <div className= "min-h-screen bg-gray-50 flex items-center justify-center" >
            <div className="text-center" >
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600" > </div>
                    < p className = "mt-4 text-gray-600" > Loading tour...</p>
                        </div>
                        </div>
        );
    }

if (isPreviewMode) {
    const currentStep = tour.steps?.[previewStepIndex];
    return (
        <div className= "min-h-screen bg-black text-white relative" >
        <div className="absolute top-4 right-4 z-10 flex gap-2" >
            <button
                        onClick={ () => setIsPreviewMode(false) }
    className = "px-4 py-2 bg-gray-700 rounded hover:bg-gray-600 transition-colors"
        >
        Exit Preview
            </button>
            </div>

    {
        currentStep && (
            <div className="flex items-center justify-center min-h-screen p-8" >
                <div className="max-w-4xl w-full" >
                    <div className="relative mb-6" >
                        <img
                                    src={ currentStep.imageUrl || generatePlaceholder() }
        alt = { currentStep.title }
        className = "w-full rounded-lg shadow-2xl transition-all duration-500 ease-in-out"
            />

            {/* Animated annotations */ }
        {
            currentStep.annotations?.map((annotation, index) => (
                <div
                                        key= { annotation.id }
                                        className = "absolute bg-blue-500 text-white px-3 py-2 rounded-lg shadow-lg animate-bounce"
                                        style = {{
                left: `${annotation.x}%`,
                top: `${annotation.y}%`,
                transform: 'translate(-50%, -50%)',
                animationDelay: `${index * 0.2}s`
            }}
                                    >
            { annotation.text }
            </div>
                                ))
    }
    </div>

        < div className = "text-center" >
            <h2 className="text-3xl font-bold mb-4" > { currentStep.title } </h2>
                < p className = "text-lg text-gray-300 mb-8" > { currentStep.description } </p>

                    < div className = "flex justify-center gap-4" >
                        <button
                                        onClick={ prevPreviewStep }
    className = "px-6 py-3 bg-blue-600 rounded hover:bg-blue-500 transition-colors"
        >
        Previous
        </button>
        < span className = "px-6 py-3 text-gray-300" >
            { previewStepIndex + 1
} of { tour.steps?.length || 0 }
</span>
    < button
onClick = { nextPreviewStep }
className = "px-6 py-3 bg-blue-600 rounded hover:bg-blue-500 transition-colors"
    >
    Next
    </button>
    </div>
    </div>
    </div>
    </div>
                )}
</div>
        );
    }

return (
    <div className= "min-h-screen bg-gray-50" >
    {/* Header */ }
    < div className = "bg-white shadow-sm border-b" >
        <div className="max-w-7xl mx-auto px-4 py-4" >
            <div className="flex justify-between items-center" >
                <div>
                <h1 className="text-2xl font-bold text-gray-900" > Tour Editor </h1>
                    < p className = "text-gray-600" > Create and edit interactive product tours </p>
                        </div>
                        < div className = "flex gap-3" >
                            <button
                                onClick={ saveTour }
disabled = { isSaving || !tour.title?.trim()}
className = "px-4 py-2 bg-green-600 text-white rounded hover:bg-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
    >
    { isSaving? 'Saving...': (tourId && tourId !== 'new' ? 'Update Tour' : 'Save Tour') }
    </button>
    < button
onClick = {() => setIsPreviewMode(true)}
disabled = {!tour.steps?.length}
className = "px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
    >
    Preview Tour
        </button>
        < button
onClick = { addNewStep }
className = "px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-500 transition-colors"
    >
    Add Step
        </button>
        </div>
        </div>
        </div>
        </div>

        < div className = "max-w-7xl mx-auto p-6" >
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" >
                {/* Left Panel - Tour Details & Recording */ }
                < div className = "space-y-6" >
                    {/* Tour Info */ }
                    < div className = "bg-white rounded-lg shadow p-6" >
                        <h3 className="text-lg font-semibold mb-4" > Tour Information </h3>
                            < div className = "space-y-4" >
                                <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1" >
                                    Title
                                    </label>
                                    < input
type = "text"
value = { tour.title || '' }
onChange = {(e) => setTour(prev => ({ ...prev, title: e.target.value }))}
className = "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
placeholder = "Enter tour title"
    />
    </div>
    < div >
    <label className="block text-sm font-medium text-gray-700 mb-1" >
        Description
        </label>
        < textarea
value = { tour.description || '' }
onChange = {(e) => setTour(prev => ({ ...prev, description: e.target.value }))}
className = "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
rows = { 3}
placeholder = "Enter tour description"
    />
    </div>
    < div >
    <label className="flex items-center" >
        <input
                                            type="checkbox"
checked = { tour.isPublic || false }
onChange = {(e) => setTour(prev => ({ ...prev, isPublic: e.target.checked }))}
className = "mr-2"
    />
    <span className="text-sm font-medium text-gray-700" > Make tour public </span>
        </label>
        </div>
        </div>
        </div>

{/* Screen Recording */ }
<div className="bg-white rounded-lg shadow p-6" >
    <h3 className="text-lg font-semibold mb-4" > Screen Recording </h3>
        < div className = "space-y-4" >
            <div className="flex gap-2" >
                {!isRecording ? (
                    <button
                                            onClick= { startRecording }
                                            className = "flex-1 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-500 transition-colors"
    >
    Start Recording
        </button>
                                    ) : (
    <button
                                            onClick= { stopRecording }
className = "flex-1 px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-500 transition-colors"
    >
    Stop Recording
        </button>
                                    )}
</div>

{
    recordedChunks.length > 0 && (
        <div className="space-y-2" >
            <video
                                            ref={ videoRef }
    controls
    className = "w-full rounded border"
        />
        <button
                                            onClick={ convertRecordingToSteps }
    className = "w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-500 transition-colors"
        >
        Convert to Steps
            </button>
            </div>
                                )
}
<canvas ref={ canvasRef } className = "hidden" />
    </div>
    </div>
    </div>

{/* Center Panel - Step Editor */ }
<div className="lg:col-span-2" >
{
    editingStep?(
                            <div className = "bg-white rounded-lg shadow p-6" >
            <div className="flex justify-between items-center mb-6">
    <h3 className="text-lg font-semibold" > Edit Step </h3>
        < div className = "flex gap-2" >
            <button
                                            onClick={ saveStep }
className = "px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-500 transition-colors"
    >
    Save Step
        </button>
        < button
onClick = {() => setEditingStep(null)}
className = "px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-500 transition-colors"
    >
    Cancel
    </button>
    </div>
    </div>

    < div className = "space-y-6" >
        {/* Step Details */ }
        < div className = "grid grid-cols-1 md:grid-cols-2 gap-4" >
            <div>
            <label className="block text-sm font-medium text-gray-700 mb-1" >
                Step Title
                    </label>
                    < input
type = "text"
value = { editingStep.title }
onChange = {(e) => setEditingStep(prev => prev ? { ...prev, title: e.target.value } : null)}
className = "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
placeholder = "Enter step title"
    />
    </div>
    < div >
    <label className="block text-sm font-medium text-gray-700 mb-1" >
        Order
        </label>
        < input
type = "number"
value = { editingStep.order }
onChange = {(e) => setEditingStep(prev => prev ? { ...prev, order: parseInt(e.target.value) } : null)}
className = "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
    />
    </div>
    </div>

    < div >
    <label className="block text-sm font-medium text-gray-700 mb-1" >
        Description
        </label>
        < textarea
value = { editingStep.description }
onChange = {(e) => setEditingStep(prev => prev ? { ...prev, description: e.target.value } : null)}
className = "w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
rows = { 3}
placeholder = "Enter step description"
    />
    </div>

{/* Image Upload Area */ }
<div>
    <label className="block text-sm font-medium text-gray-700 mb-2" >
        Screenshot
        </label>
        < div
onDragOver = { handleDragOver }
onDrop = {(e) => handleDrop(e)}
className = "border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors cursor-pointer"
onClick = {() => fileInputRef.current?.click()}
                                        >
{
    editingStep.imageUrl ? (
        <div className= "relative" >
        <img
                                                        src={ editingStep.imageUrl }
alt = "Step screenshot"
className = "max-w-full h-auto rounded"
onClick = { addAnnotation }
    />

    {/* Annotations */ }
{
    editingStep.annotations?.map((annotation) => (
        <div
                                                            key= { annotation.id }
                                                            className = "absolute bg-blue-500 text-white px-2 py-1 rounded text-sm cursor-pointer hover:bg-blue-600"
                                                            style = {{
        left: `${annotation.x}%`,
        top: `${annotation.y}%`,
        transform: 'translate(-50%, -50%)'
    }}
onClick = {(e) => {
    e.stopPropagation();
    const newText = prompt('Edit annotation:', annotation.text);
    if (newText !== null) {
        updateAnnotation(annotation.id, newText);
    }
}}
onDoubleClick = {(e) => {
    e.stopPropagation();
    deleteAnnotation(annotation.id);
}}
                                                        >
    { annotation.text }
    </div>
                                                    ))}
</div>
                                            ) : (
    <div className= "space-y-4" >
    <div className="text-gray-500" >
        <svg className="mx-auto h-12 w-12 mb-4" stroke = "currentColor" fill = "none" viewBox = "0 0 48 48" >
            <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth = "2" strokeLinecap = "round" strokeLinejoin = "round" />
                </svg>
                < p > Drop screenshot here or click to upload </p>
                    </div>
                    < div className = "flex gap-2 justify-center" >
                        <button
                                                            onClick={
    (e) => {
        e.stopPropagation();
        setEditingStep(prev => prev ? { ...prev, imageUrl: generatePlaceholder() } : null);
    }
}
className = "px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors"
    >
    Use Placeholder
        </button>
        </div>
        </div>
                                            )}
</div>
    < input
ref = { fileInputRef }
type = "file"
accept = "image/*"
onChange = {(e) => {
    const file = e.target.files?.[0];
    if (file) handleImageUpload(file);
}}
className = "hidden"
    />
    <p className="text-xs text-gray-500 mt-2" >
        Click on the image to add annotations.Double - click annotations to delete them.
                                        </p>
            </div>
            </div>
            </div>
                        ) : (
    /* Steps List */
    <div className= "bg-white rounded-lg shadow p-6" >
    <div className="flex justify-between items-center mb-6" >
        <h3 className="text-lg font-semibold" > Tour Steps </h3>
            < span className = "text-sm text-gray-500" >
                { tour.steps?.length || 0 } steps
                    </span>
                    </div>

{
    tour.steps && tour.steps.length > 0 ? (
        <div className= "space-y-4" >
        {
            tour.steps
                .sort((a, b) => a.order - b.order)
                .map((step) => (
                    <div
                                                key= { step.id }
                                                className = "border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                    <div className="flex gap-4" >
                <div className="flex-shrink-0" >
                <img
                                                            src={ step.imageUrl || generatePlaceholder(200, 150) }
                                                            alt = { step.title }
                                                            className = "w-24 h-18 object-cover rounded"
                    />
                    </div>
                    < div className = "flex-1" >
                    <div className="flex justify-between items-start mb-2" >
                <h4 className="font-medium text-gray-900" >
                { step.order }. { step.title }
                </h4>
                < div className = "flex gap-2" >
                <button
                                                                    onClick={() => editStep(step)}
                                                                    className = "text-blue-600 hover:text-blue-800 transition-colors"
        >
        Edit
        </button>
        < button
    onClick = {() => deleteStep(step.id)
}
className = "text-red-600 hover:text-red-800 transition-colors"
    >
    Delete
    </button>
    </div>
    </div>
    < p className = "text-gray-600 text-sm mb-2" > { step.description } </p>
{
    step.annotations && step.annotations.length > 0 && (
        <div className="flex flex-wrap gap-1" >
        {
            step.annotations.map((ann) => (
                <span
                                                                        key= { ann.id }
                                                                        className = "px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded"
                >
                { ann.text }
                </span>
            ))
        }
            </div>
                                                        )
}
</div>
    </div>
    </div>
                                        ))}
</div>
                                ) : (
    <div className= "text-center py-12" >
    <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill = "none" viewBox = "0 0 24 24" stroke = "currentColor" >
        <path strokeLinecap="round" strokeLinejoin = "round" strokeWidth = "2" d = "M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            < h3 className = "text-lg font-medium text-gray-900 mb-2" > No steps yet </h3>
                < p className = "text-gray-500 mb-4" > Get started by adding your first tour step or recording your screen.</p>
                    < button
onClick = { addNewStep }
className = "px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-500 transition-colors"
    >
    Add First Step
        </button>
        </div>
                                )}
</div>
                        )}
</div>
    </div>
    </div>
    </div>
    );
};

export default TourEditor;