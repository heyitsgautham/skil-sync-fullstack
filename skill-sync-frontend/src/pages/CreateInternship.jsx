import { useRef, useState } from 'react';
import { Alert, Box, Button, CircularProgress, TextField, Typography } from '@mui/material';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import PageHeader from '../components/ui/PageHeader';
import api from '../services/api';
import DocumentUploadSection from './createInternship/DocumentUploadSection';
import PostingLogisticsFields from './createInternship/PostingLogisticsFields';
import SkillListEditor from './createInternship/SkillListEditor';

const CreateInternship = () => {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);
    const [loading, setLoading] = useState(false);
    const [extracting, setExtracting] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');
    const [extractionSuccess, setExtractionSuccess] = useState('');
    const [uploadedFileName, setUploadedFileName] = useState('');
    const [requiredSkillInput, setRequiredSkillInput] = useState('');
    const [preferredSkillInput, setPreferredSkillInput] = useState('');
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        required_skills: [],
        preferred_skills: [],
        location: '',
        duration: '',
        stipend: '',
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
        if (error) setError('');
        if (extractionSuccess) setExtractionSuccess('');
    };

    const handleFileSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Validate file type
        const allowedTypes = ['.pdf', '.docx', '.doc', '.txt'];
        const fileName = file.name.toLowerCase();
        const isValidType = allowedTypes.some((ext) => fileName.endsWith(ext));

        if (!isValidType) {
            toast.error('Invalid file type. Please upload PDF, DOCX, DOC, or TXT files.');
            setError('Invalid file type. Supported formats: PDF, DOCX, DOC, TXT');
            return;
        }

        handleDocumentUpload(file);
    };

    const handleDocumentUpload = async (file) => {
        setUploading(true);
        setError('');
        setExtractionSuccess('');
        setUploadedFileName(file.name);

        const formDataUpload = new FormData();
        formDataUpload.append('file', file);

        try {
            const response = await api.post('/internship/parse-document', formDataUpload, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            const extractedData = response.data;

            // Pre-fill form with extracted data (but NOT skills - user must click Extract button)
            setFormData({
                title: extractedData.title || '',
                description: extractedData.description || '',
                required_skills: [], // Don't populate yet - wait for Extract button
                preferred_skills: [], // Don't populate yet - wait for Extract button
                location: extractedData.location || '',
                duration: extractedData.duration || '',
                stipend: extractedData.stipend || '',
            });

            const totalSkills =
                (extractedData.required_skills?.length || 0) + (extractedData.preferred_skills?.length || 0);

            setExtractionSuccess(
                `Filled the form from ${file.name}. It mentions ${totalSkills} ${totalSkills === 1 ? 'skill' : 'skills'}. Press "Find skills in the description" to add them.`,
            );
        } catch (err) {
            const errorMessage = err.response?.data?.detail || 'Failed to parse document';
            setError(errorMessage);
            toast.error(errorMessage);
            setUploadedFileName('');
        } finally {
            setUploading(false);
            // Clear file input
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const handleExtractSkills = async () => {
        if (!formData.description.trim()) {
            toast.error('Write the description first');
            return;
        }

        setExtracting(true);
        setError('');
        setExtractionSuccess('');

        try {
            const response = await api.post('/internship/extract-skills', {
                job_description: formData.description,
            });

            const { required_skills, preferred_skills } = response.data;

            // Merge with existing skills (avoiding duplicates)
            const newRequiredSkills = [...new Set([...formData.required_skills, ...required_skills])];
            const newPreferredSkills = [...new Set([...formData.preferred_skills, ...preferred_skills])];

            setFormData({
                ...formData,
                required_skills: newRequiredSkills,
                preferred_skills: newPreferredSkills,
            });

            const totalExtracted = required_skills.length + preferred_skills.length;
            setExtractionSuccess(
                `Found ${totalExtracted} skills, ${required_skills.length} required and ${preferred_skills.length} nice to have. Check them before you post.`,
            );
        } catch (err) {
            console.error('❌ Error extracting skills:', err);
            const errorMessage = err.response?.data?.detail || 'Failed to extract skills';
            setError(errorMessage);
            toast.error(errorMessage);
        } finally {
            setExtracting(false);
        }
    };

    const handleAddSkill = (type) => {
        const input = type === 'required' ? requiredSkillInput : preferredSkillInput;
        const skillArray = type === 'required' ? formData.required_skills : formData.preferred_skills;

        if (input.trim() && !skillArray.includes(input.trim())) {
            setFormData({
                ...formData,
                [type === 'required' ? 'required_skills' : 'preferred_skills']: [...skillArray, input.trim()],
            });
            if (type === 'required') {
                setRequiredSkillInput('');
            } else {
                setPreferredSkillInput('');
            }
        }
    };

    const handleSkillKeyPress = (e, type) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAddSkill(type);
        }
    };

    const handleRemoveSkill = (skillToRemove, type) => {
        const field = type === 'required' ? 'required_skills' : 'preferred_skills';
        setFormData({
            ...formData,
            [field]: formData[field].filter((skill) => skill !== skillToRemove),
        });
    };

    const handleMoveSkill = (skill, from) => {
        const fromField = from === 'required' ? 'required_skills' : 'preferred_skills';
        const toField = from === 'required' ? 'preferred_skills' : 'required_skills';

        setFormData({
            ...formData,
            [fromField]: formData[fromField].filter((s) => s !== skill),
            [toField]: [...formData[toField], skill],
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.title.trim() || !formData.description.trim()) {
            setError('Title and description are required');
            return;
        }

        setError('');
        setLoading(true);

        try {
            await api.post('/internship/post', formData);
            toast.success('Internship posted');
            navigate('/internships');
        } catch (err) {
            const errorMessage = err.response?.data?.detail || 'Failed to post internship';
            setError(errorMessage);
            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const skillLists = ['required', 'preferred'].map((type) => (
        <SkillListEditor
            key={type}
            type={type}
            skills={type === 'required' ? formData.required_skills : formData.preferred_skills}
            input={type === 'required' ? requiredSkillInput : preferredSkillInput}
            setInput={type === 'required' ? setRequiredSkillInput : setPreferredSkillInput}
            loading={loading}
            onAdd={handleAddSkill}
            onKeyPress={handleSkillKeyPress}
            onRemove={handleRemoveSkill}
            onMove={handleMoveSkill}
        />
    ));

    return (
        <Layout>
            <Box sx={{ maxWidth: 720 }}>
                <PageHeader title="Post an internship">
                    Students are ranked against the required skills, so list the ones that matter most.
                </PageHeader>
                <DocumentUploadSection
                    fileInputRef={fileInputRef}
                    handleFileSelect={handleFileSelect}
                    uploading={uploading}
                    uploadedFileName={uploadedFileName}
                />
                {error && (
                    <Alert severity="error" sx={{ mt: 2 }}>
                        {error}
                    </Alert>
                )}
                {extractionSuccess && (
                    <Alert severity="success" sx={{ mt: 2 }}>
                        {extractionSuccess}
                    </Alert>
                )}
                <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2.5 }}>
                    <TextField
                        margin="dense"
                        required
                        fullWidth
                        id="title"
                        label="Title"
                        name="title"
                        value={formData.title}
                        onChange={handleChange}
                        disabled={loading}
                    />
                    <TextField
                        margin="dense"
                        required
                        fullWidth
                        multiline
                        rows={7}
                        id="description"
                        label="Description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        disabled={loading}
                        helperText="What the intern will do, and what you're looking for"
                    />
                    <PostingLogisticsFields formData={formData} handleChange={handleChange} loading={loading} />

                    <Box
                        sx={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 1.5,
                            mt: 4,
                            mb: 2,
                        }}
                    >
                        <Typography variant="h2">Skills</Typography>
                        <Button
                            variant="outlined"
                            onClick={handleExtractSkills}
                            disabled={loading || extracting || !formData.description.trim()}
                            startIcon={extracting ? <CircularProgress size={16} color="inherit" /> : null}
                        >
                            {extracting ? 'Finding skills' : 'Find skills in the description'}
                        </Button>
                    </Box>
                    {skillLists}

                    <Box sx={{ display: 'flex', gap: 1, mt: 4 }}>
                        <Button type="submit" variant="contained" size="large" disabled={loading}>
                            {loading ? 'Posting' : 'Post internship'}
                        </Button>
                        <Button size="large" onClick={() => navigate('/internships')} disabled={loading}>
                            Cancel
                        </Button>
                    </Box>
                </Box>
            </Box>
        </Layout>
    );
};

export default CreateInternship;
