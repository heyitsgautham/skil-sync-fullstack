import { useEffect, useState } from 'react';
import SearchIcon from '@mui/icons-material/Search';
import { Alert, Button, InputAdornment, TextField, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import InternshipApplicationDialog from '../components/InternshipApplicationDialog';
import InternshipRow, { AppliedMark, InternshipRows } from '../components/InternshipRow';
import Layout from '../components/Layout';
import EmptyState from '../components/ui/EmptyState';
import Notice from '../components/ui/Notice';
import PageHeader from '../components/ui/PageHeader';
import RowsSkeleton from '../components/ui/RowsSkeleton';
import apiClient from '../services/api';
import DeleteInternshipDialog from './internshipList/DeleteInternshipDialog';
import EditInternshipDialog from './internshipList/EditInternshipDialog';
import InternshipDetailsDialog from './internshipList/InternshipDetailsDialog';

// The internships a student already applied to, so the list does not offer a form the API will refuse
const fetchAppliedIds = async () => {
    try {
        const response = await apiClient.get('/internship/applications/my-applications');
        return new Set(response.data.map((application) => application.internship_id));
    } catch (err) {
        console.error('Error fetching applications:', err);
        return new Set();
    }
};

// The student's own skills, so each posting can mark the ones they have. Unknown skills mark nothing.
const fetchOwnSkills = async () => {
    try {
        return (await apiClient.get('/profile/me')).data.skills || undefined;
    } catch (err) {
        console.error('Error fetching profile:', err);
        return undefined;
    }
};

const InternshipList = () => {
    const [ownSkills, setOwnSkills] = useState();
    const [internships, setInternships] = useState([]);
    const [filteredInternships, setFilteredInternships] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [appliedIds, setAppliedIds] = useState(() => new Set());
    const [userRole, setUserRole] = useState('');
    const [selectedInternship, setSelectedInternship] = useState(null);
    const [applicationDialogOpen, setApplicationDialogOpen] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [showSuccess, setShowSuccess] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [internshipToDelete, setInternshipToDelete] = useState(null);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
    const [editFormData, setEditFormData] = useState({
        title: '',
        description: '',
        location: '',
        duration: '',
        stipend: '',
        required_skills: [],
    });

    useEffect(() => {
        // Get user role from localStorage
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        setUserRole(user.role || '');
        fetchInternships(user.role);
    }, []);

    useEffect(() => {
        // Filter internships based on search query
        if (searchQuery.trim() === '') {
            setFilteredInternships(internships);
        } else {
            const query = searchQuery.toLowerCase();
            const filtered = internships.filter(
                (internship) =>
                    internship.title.toLowerCase().includes(query) ||
                    internship.description.toLowerCase().includes(query) ||
                    internship.company_name?.toLowerCase().includes(query) ||
                    internship.location?.toLowerCase().includes(query) ||
                    internship.required_skills?.some((skill) => skill.toLowerCase().includes(query)),
            );
            setFilteredInternships(filtered);
        }
    }, [searchQuery, internships]);

    const fetchInternships = async (role) => {
        setLoading(true);
        setError('');
        try {
            // If user is a company, fetch only their internships
            // Otherwise, fetch all internships
            const endpoint = role === 'company' ? '/internship/my-posts' : '/internship/list';
            const response = await apiClient.get(endpoint);
            setInternships(response.data);
            setFilteredInternships(response.data);
            if (role === 'student') {
                fetchAppliedIds().then(setAppliedIds);
                fetchOwnSkills().then(setOwnSkills);
            }
        } catch (err) {
            console.error('Error fetching internships:', err);
            setError(err.response?.data?.detail || 'Failed to load internships');
        } finally {
            setLoading(false);
        }
    };

    const handleApply = (internship) => {
        setSelectedInternship(internship);
        setApplicationDialogOpen(true);
    };

    const handleViewDetails = (internship) => {
        setSelectedInternship(internship);
        setDetailsDialogOpen(true);
    };

    const handleApplicationSuccess = (result) => {
        setSuccessMessage(result.message);
        setShowSuccess(true);
        // Optionally refresh internships list
        fetchInternships(userRole);
    };

    const handleCloseSuccess = () => {
        setShowSuccess(false);
    };

    const handleEditClick = (internship) => {
        setSelectedInternship(internship);
        setEditFormData({
            title: internship.title,
            description: internship.description,
            location: internship.location || '',
            duration: internship.duration || '',
            stipend: internship.stipend || '',
            required_skills: internship.required_skills || [],
        });
        setEditDialogOpen(true);
    };

    const handleEditSubmit = async () => {
        try {
            // Convert required_skills string to array if needed
            const skills =
                typeof editFormData.required_skills === 'string'
                    ? editFormData.required_skills
                          .split(',')
                          .map((s) => s.trim())
                          .filter((s) => s)
                    : editFormData.required_skills;

            await apiClient.put(`/internship/${selectedInternship.id}`, {
                ...editFormData,
                required_skills: skills,
            });

            setSuccessMessage('Internship updated successfully');
            setShowSuccess(true);
            setEditDialogOpen(false);
            fetchInternships(userRole);
        } catch (err) {
            console.error('Error updating internship:', err);
            setError(err.response?.data?.detail || 'Failed to update internship');
        }
    };

    const handleDeleteClick = (internship) => {
        setInternshipToDelete(internship);
        setDeleteDialogOpen(true);
    };

    const handleDeleteConfirm = async () => {
        try {
            await apiClient.delete(`/internship/${internshipToDelete.id}`);
            setSuccessMessage('Internship deleted successfully');
            setShowSuccess(true);
            setDeleteDialogOpen(false);
            fetchInternships(userRole);
        } catch (err) {
            console.error('Error deleting internship:', err);
            setError(err.response?.data?.detail || 'Failed to delete internship');
        }
    };

    const isCompany = userRole === 'company';
    const postButton = (
        <Button variant="contained" component={Link} to="/internships/create">
            Post an internship
        </Button>
    );

    const actionsFor = (internship) => {
        const details = (
            <Button variant="outlined" onClick={() => handleViewDetails(internship)}>
                Details
            </Button>
        );
        if (userRole === 'admin') {
            return (
                <>
                    {details}
                    <Button variant="outlined" onClick={() => handleEditClick(internship)}>
                        Edit
                    </Button>
                    <Button
                        variant="outlined"
                        color="error"
                        onClick={() => handleDeleteClick(internship)}
                        sx={{ color: 'error.main' }}
                    >
                        Delete
                    </Button>
                </>
            );
        }
        if (isCompany) {
            return (
                <>
                    {details}
                    <Button variant="outlined" component={Link} to={`/intelligent-ranking?internship=${internship.id}`}>
                        Compare candidates
                    </Button>
                </>
            );
        }
        const applied = appliedIds.has(internship.id);
        return (
            <>
                {details}
                {applied ? (
                    <AppliedMark />
                ) : (
                    <Button variant="contained" onClick={() => handleApply(internship)}>
                        Apply
                    </Button>
                )}
            </>
        );
    };

    return (
        <Layout>
            <PageHeader title={isCompany ? 'Internships' : 'All internships'} actions={isCompany && postButton} />
            <TextField
                fullWidth
                size="small"
                type="search"
                placeholder="Search by title, company, skill or location"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                sx={{ maxWidth: 460, mb: 2 }}
                slotProps={{
                    htmlInput: { 'aria-label': 'Search internships' },
                    input: {
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchIcon fontSize="small" />
                            </InputAdornment>
                        ),
                    },
                }}
            />
            {error && (
                <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}
            {loading && <RowsSkeleton rows={4} height={120} />}
            {!loading && filteredInternships.length === 0 && !error && (
                <EmptyState
                    title={searchQuery ? 'Nothing matches that search' : 'No internships yet'}
                    action={
                        searchQuery ? (
                            <Button variant="outlined" onClick={() => setSearchQuery('')}>
                                Clear search
                            </Button>
                        ) : (
                            isCompany && postButton
                        )
                    }
                >
                    {!searchQuery &&
                        (isCompany
                            ? 'Post one with the skills you need, and students are ranked against them.'
                            : 'New postings show up here.')}
                </EmptyState>
            )}
            {!loading && filteredInternships.length > 0 && (
                <>
                    <Typography variant="body2" color="text.secondary" role="status" sx={{ mb: 1.5 }}>
                        {filteredInternships.length} {filteredInternships.length === 1 ? 'internship' : 'internships'}
                    </Typography>
                    <InternshipRows>
                        {filteredInternships.map((internship) => (
                            <InternshipRow
                                key={internship.id}
                                internship={isCompany ? { ...internship, company_name: undefined } : internship}
                                ownSkills={ownSkills}
                                actions={actionsFor(internship)}
                            />
                        ))}
                    </InternshipRows>
                </>
            )}

            <InternshipApplicationDialog
                open={applicationDialogOpen}
                onClose={() => setApplicationDialogOpen(false)}
                internship={selectedInternship}
                onSuccess={handleApplicationSuccess}
            />
            <EditInternshipDialog
                editDialogOpen={editDialogOpen}
                setEditDialogOpen={setEditDialogOpen}
                editFormData={editFormData}
                setEditFormData={setEditFormData}
                handleEditSubmit={handleEditSubmit}
            />
            <DeleteInternshipDialog
                deleteDialogOpen={deleteDialogOpen}
                setDeleteDialogOpen={setDeleteDialogOpen}
                internshipToDelete={internshipToDelete}
                handleDeleteConfirm={handleDeleteConfirm}
            />
            <InternshipDetailsDialog
                detailsDialogOpen={detailsDialogOpen}
                setDetailsDialogOpen={setDetailsDialogOpen}
                selectedInternship={selectedInternship}
                canEdit={userRole === 'company' || userRole === 'admin'}
                handleEditClick={handleEditClick}
            />
            <Notice open={showSuccess} message={successMessage} severity="success" onClose={handleCloseSuccess} />
        </Layout>
    );
};

export default InternshipList;
