import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../../services/apiConfig';

/** Resume list, upload, reading and profile sync state for the resume page. */
export default function useResumeIntelligence() {
    const [file, setFile] = useState(null);
    const [parsedData, setParsedData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [loadingResumes, setLoadingResumes] = useState(false);
    const [processingDetails, setProcessingDetails] = useState(null);
    const [dragActive, setDragActive] = useState(false);
    // True only while a new file is being read, which takes far longer than opening a stored one
    const [reading, setReading] = useState(false);
    const [myResumes, setMyResumes] = useState([]);
    const [selectedResumeId, setSelectedResumeId] = useState(null);
    // Fetch user's resumes on component mount
    useEffect(() => {
        fetchMyResumes().then(showResumeInUse);
    }, []);

    // Set by the first thing the student does, after which the opening view must not appear over it
    const hasActed = useRef(false);

    // Open on what was read from the resume in use, without putting it in use again
    const showResumeInUse = async (resumes) => {
        const inUse = resumes?.find((resume) => resume.is_active === 1);
        if (!inUse) return;
        try {
            const response = await axios.get(`${API_BASE_URL}/resume/${inUse.id}/parsed-data`, {
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
            });
            if (hasActed.current) return;
            setParsedData(response.data.structured_data);
            setSelectedResumeId(inUse.id);
        } catch (error) {
            // Older resumes have nothing stored to show, and choosing one says so
            console.error('Error loading the resume in use:', error);
        }
    };

    // Fetch all resumes for current user
    const fetchMyResumes = async () => {
        setLoadingResumes(true);
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_BASE_URL}/resume/my-resumes`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setMyResumes(response.data);
            return response.data;
        } catch (error) {
            console.error('Error fetching resumes:', error);
            toast.error('Failed to load your resumes');
        } finally {
            setLoadingResumes(false);
        }
    };

    // Load parsed data for a specific resume and automatically save to profile
    const loadResumeData = async (resumeId) => {
        hasActed.current = true;
        setLoading(true);
        setSelectedResumeId(resumeId);
        try {
            const token = localStorage.getItem('token');

            // First, update the UI immediately for instant feedback
            setMyResumes((prevResumes) =>
                prevResumes.map((resume) => ({
                    ...resume,
                    is_active: resume.id === resumeId ? 1 : 0,
                })),
            );

            // Then, activate the resume in the database
            try {
                await axios.put(
                    `${API_BASE_URL}/resume/${resumeId}/activate`,
                    {},
                    {
                        headers: { Authorization: `Bearer ${token}` },
                    },
                );
            } catch (activateError) {
                console.error('Error activating resume:', activateError);
                // Revert the optimistic update if activation failed
                await fetchMyResumes();
                // Continue anyway to load the data
            }

            // Then, get parsed data
            const response = await axios.get(`${API_BASE_URL}/resume/${resumeId}/parsed-data`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const structuredData = response.data.structured_data;
            setParsedData(structuredData);
            setProcessingDetails(response.data.processing_details);

            // Automatically save to profile
            if (structuredData && structuredData.all_skills) {
                try {
                    await axios.put(
                        `${API_BASE_URL}/students/profile`,
                        {
                            skills: structuredData.all_skills,
                            total_experience_years: structuredData.total_experience_years || 0,
                        },
                        {
                            headers: { Authorization: `Bearer ${token}` },
                        },
                    );
                    toast.success('This resume is now in use');
                } catch (profileError) {
                    console.error('Error updating profile:', profileError);
                    toast.success('This resume is now in use');
                    // Don't show error to user, just log it
                }
            } else {
                toast.success('This resume is now in use');
            }
        } catch (error) {
            console.error('Error loading resume:', error);
            toast.error(error.response?.data?.detail || 'Failed to load resume data');
        } finally {
            setLoading(false);
        }
    };

    const chooseFile = (chosen) => {
        if (!chosen) return;
        const validTypes = [
            'application/pdf',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/msword',
            'text/plain',
        ];
        if (!validTypes.includes(chosen.type)) {
            toast.error('Please upload a PDF, DOCX, DOC, or TXT file');
            return;
        }
        if (chosen.size > 10 * 1024 * 1024) {
            toast.error('File size must be less than 10MB');
            return;
        }
        hasActed.current = true;
        setFile(chosen);
        setParsedData(null);
        setProcessingDetails(null);
        setSelectedResumeId(null);
    };

    const handleFileUpload = (e) => chooseFile(e.target.files?.[0]);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        chooseFile(e.dataTransfer.files?.[0]);
    };

    // Delete resume handler
    const handleDeleteResume = async (resumeId, resumeName, event) => {
        // Stop event propagation to prevent card click
        event.stopPropagation();

        if (!window.confirm(`Are you sure you want to delete "${resumeName}"?`)) {
            return;
        }

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`${API_BASE_URL}/resume/${resumeId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            toast.success('Resume deleted');

            // If the deleted resume was being viewed, clear the view
            if (selectedResumeId === resumeId) {
                setParsedData(null);
                setProcessingDetails(null);
                setSelectedResumeId(null);
            }

            // Refresh the resumes list
            fetchMyResumes();
        } catch (error) {
            console.error('Error deleting resume:', error);
            toast.error(error.response?.data?.detail || 'Failed to delete resume');
        }
    };

    const handleParseResume = async () => {
        if (!file) {
            toast.error('Please select a file first');
            return;
        }

        setLoading(true);
        setReading(true);
        setParsedData(null);
        setProcessingDetails(null);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(`${API_BASE_URL}/filter/parse-resume`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`,
                },
            });

            const structuredData = response.data.structured_data;
            setParsedData(structuredData);
            setProcessingDetails(response.data.processing_details);
            setFile(null); // Clear file selection

            // Automatically save to profile
            if (structuredData && structuredData.all_skills) {
                try {
                    await axios.put(
                        `${API_BASE_URL}/students/profile`,
                        {
                            skills: structuredData.all_skills,
                            total_experience_years: structuredData.total_experience_years || 0,
                        },
                        {
                            headers: { Authorization: `Bearer ${token}` },
                        },
                    );
                    toast.success('Resume read, and your profile is up to date');
                } catch (profileError) {
                    console.error('Error updating profile:', profileError);
                    toast.success('Resume read');
                }
            } else {
                toast.success('Resume read');
            }

            // Refresh resumes list
            fetchMyResumes();
        } catch (error) {
            console.error('Error parsing resume:', error);
            toast.error(error.response?.data?.detail || 'Failed to parse resume. Please try again.');
        } finally {
            setLoading(false);
            setReading(false);
        }
    };

    return {
        file,
        setFile,
        parsedData,
        setParsedData,
        loading,
        reading,
        loadingResumes,
        processingDetails,
        setProcessingDetails,
        dragActive,
        myResumes,
        selectedResumeId,
        loadResumeData,
        handleFileUpload,
        handleDrag,
        handleDrop,
        handleDeleteResume,
        handleParseResume,
    };
}
