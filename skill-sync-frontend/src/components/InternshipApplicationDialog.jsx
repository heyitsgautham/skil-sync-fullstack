import { useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Checkbox,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControlLabel,
    Typography,
} from '@mui/material';
import apiClient from '../services/api';

/** Apply to one internship, with the active resume or one written for it. */
const InternshipApplicationDialog = ({ open, onClose, internship, onSuccess }) => {
    const [useTailoredResume, setUseTailoredResume] = useState(false);
    const [tailoredResumeFile, setTailoredResumeFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            // Validate file type
            const allowedTypes = ['.pdf', '.doc', '.docx', '.txt'];
            const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();

            if (!allowedTypes.includes(fileExtension)) {
                setError(`Invalid file type. Allowed: ${allowedTypes.join(', ')}`);
                return;
            }

            // Validate file size (max 10MB)
            if (file.size > 10 * 1024 * 1024) {
                setError('File size must be less than 10MB');
                return;
            }

            setTailoredResumeFile(file);
            setError('');
        }
    };

    const handleRemoveFile = () => {
        setTailoredResumeFile(null);
    };

    const handleSubmit = async () => {
        setLoading(true);
        setError('');

        try {
            // Create FormData for multipart/form-data request
            const formData = new FormData();

            // Add use_tailored_resume flag
            formData.append('use_tailored_resume', (useTailoredResume && tailoredResumeFile !== null).toString());

            // Add tailored resume file if provided
            if (useTailoredResume && tailoredResumeFile) {
                formData.append('tailored_resume', tailoredResumeFile);
            }

            const response = await apiClient.post(`/internship/${internship.id}/apply`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            // Show success message with match score
            const matchScore = response.data.application_similarity_score || response.data.match_score;
            const resumeType = response.data.used_tailored_resume ? 'tailored' : 'active';

            if (onSuccess) {
                onSuccess({
                    message: `Applied with your ${resumeType} resume. ${matchScore}% match.`,
                    matchScore,
                    resumeType,
                });
            }

            handleClose();
        } catch (err) {
            console.error('Error applying to internship:', err);
            setError(err.response?.data?.detail || 'Failed to submit application');
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        setUseTailoredResume(false);
        setTailoredResumeFile(null);
        setError('');
        onClose();
    };

    if (!internship) return null;

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth aria-labelledby="apply-title">
            <DialogTitle id="apply-title">Apply to {internship.title}</DialogTitle>
            <DialogContent>
                <Typography color="text.secondary">
                    {internship.company_name} sees your resume, your match and your contact details. You can follow the
                    result under Applications.
                </Typography>
                {error && (
                    <Alert severity="error" onClose={() => setError('')} sx={{ mt: 2 }}>
                        {error}
                    </Alert>
                )}
                <FormControlLabel
                    sx={{ mt: 2 }}
                    control={
                        <Checkbox
                            checked={useTailoredResume}
                            onChange={(e) => setUseTailoredResume(e.target.checked)}
                        />
                    }
                    label="Use a resume written for this internship"
                />
                {useTailoredResume && (
                    <Box sx={{ pl: 4 }}>
                        {tailoredResumeFile ? (
                            <Chip label={tailoredResumeFile.name} onDelete={handleRemoveFile} />
                        ) : (
                            <Button variant="outlined" component="label">
                                Choose file
                                <input
                                    type="file"
                                    aria-label="Resume for this internship"
                                    hidden
                                    accept=".pdf,.doc,.docx,.txt"
                                    onChange={handleFileChange}
                                />
                            </Button>
                        )}
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                            PDF, DOC, DOCX or TXT, up to 10 MB
                        </Typography>
                    </Box>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose} disabled={loading}>
                    Cancel
                </Button>
                <Button
                    onClick={handleSubmit}
                    variant="contained"
                    disabled={loading || (useTailoredResume && !tailoredResumeFile)}
                >
                    {loading ? 'Sending' : 'Send application'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default InternshipApplicationDialog;
