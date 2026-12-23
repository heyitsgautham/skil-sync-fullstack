import { useCallback, useEffect, useState } from 'react';
import ProfileFrame from '../../components/ProfileFrame';
import { API_BASE_URL } from '../../services/apiConfig';
import { responseErrorMessage } from '../../services/apiErrors';
import authService from '../../services/authService';
import CompanyProfileFields from './companyProfile/CompanyProfileFields';
import ConfirmSendDialog from './companyProfile/ConfirmSendDialog';
import JobEmailSection from './companyProfile/JobEmailSection';

/** A company's details, and the candidate report it can email to itself. */
const CompanyProfile = () => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

    // Job email state
    const [jobStats, setJobStats] = useState([]);
    const [selectedJob, setSelectedJob] = useState('');
    const [sendingEmail, setSendingEmail] = useState(false);
    const [confirmDialog, setConfirmDialog] = useState(false);

    // Match quality filter state
    const [matchFilters, setMatchFilters] = useState({
        greatMatches: true,
        goodMatches: true,
        otherMatches: true,
    });

    const [formData, setFormData] = useState({
        company_name: '',
        hr_contact_name: '',
        email: '',
        mailing_email: '',
        phone: '',
        phone_visible: false,
    });

    const token = localStorage.getItem('token');

    const fetchProfile = useCallback(async () => {
        setLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/profile/me`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                throw new Error('Failed to fetch profile');
            }

            const data = await response.json();

            // If company_name doesn't exist, try to get it from full_name or currentUser
            let companyName = data.company_name || data.full_name;
            if (!companyName) {
                const currentUser = authService.getCurrentUser();
                companyName = currentUser?.full_name || currentUser?.company_name || '';
            }

            setProfile({ ...data, company_name: companyName });
            setFormData({
                company_name: companyName,
                hr_contact_name: data.hr_contact_name || '',
                email: data.email || '',
                mailing_email: data.mailing_email || data.email || '',
                phone: data.phone || '',
                phone_visible: data.phone_visible !== undefined ? data.phone_visible : true,
            });
        } catch (error) {
            setSnackbar({
                open: true,
                message: error.message,
                severity: 'error',
            });
        } finally {
            setLoading(false);
        }
    }, [token]);

    const fetchJobStats = useCallback(async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/profile/job-email-stats`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                throw new Error(await responseErrorMessage(response, 'Failed to fetch job statistics'));
            }

            const data = await response.json();
            setJobStats(data.jobs || []);
        } catch (error) {
            console.error('Error fetching job stats:', error);
        }
    }, [token]);

    useEffect(() => {
        fetchProfile();
        fetchJobStats();
    }, [fetchProfile, fetchJobStats]);

    const handleSave = async () => {
        setSaving(true);
        try {
            // Convert company_name to full_name for backend
            const updateData = {
                full_name: formData.company_name,
                hr_contact_name: formData.hr_contact_name,
                email: formData.email,
                mailing_email: formData.mailing_email,
                phone: formData.phone,
                phone_visible: formData.phone_visible,
            };

            const response = await fetch(`${API_BASE_URL}/profile/me`, {
                method: 'PUT',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(updateData),
            });

            if (!response.ok) {
                throw new Error(await responseErrorMessage(response, 'Failed to update profile'));
            }

            const data = await response.json();

            authService.updateCurrentUser({ full_name: data.full_name, email: data.email });
            setProfile({ ...data, company_name: data.full_name || data.company_name });
            setEditing(false);
            setSnackbar({
                open: true,
                message: 'Profile saved',
                severity: 'success',
            });
        } catch (error) {
            setSnackbar({
                open: true,
                message: error.message,
                severity: 'error',
            });
        } finally {
            setSaving(false);
        }
    };

    const handleCancel = () => {
        setFormData({
            company_name: profile.company_name || '',
            hr_contact_name: profile.hr_contact_name || '',
            email: profile.email || '',
            mailing_email: profile.mailing_email || profile.email || '',
            phone: profile.phone || '',
            phone_visible: profile.phone_visible || false,
        });
        setEditing(false);
    };

    const handleSendEmail = async () => {
        if (!selectedJob) {
            setSnackbar({
                open: true,
                message: 'Pick an internship first',
                severity: 'warning',
            });
            return;
        }

        setSendingEmail(true);
        setConfirmDialog(false);

        try {
            // Prepare filter parameters
            const filters = [];
            if (matchFilters.greatMatches) filters.push('great');
            if (matchFilters.goodMatches) filters.push('good');
            if (matchFilters.otherMatches) filters.push('other');

            // Build query params
            const queryParams = new URLSearchParams();
            filters.forEach((filter) => queryParams.append('filters', filter));

            const response = await fetch(
                `${API_BASE_URL}/profile/send-job-email/${selectedJob}?${queryParams.toString()}`,
                {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                },
            );

            if (!response.ok) {
                throw new Error(await responseErrorMessage(response, 'Failed to send email'));
            }

            const data = await response.json();
            setSnackbar({
                open: true,
                message: `Report sent with ${data.total_applicants} candidates`,
                severity: 'success',
            });
            setSelectedJob('');

            // Reset filters to default (all selected)
            setMatchFilters({
                greatMatches: true,
                goodMatches: true,
                otherMatches: true,
            });
        } catch (error) {
            setSnackbar({
                open: true,
                message: error.message,
                severity: 'error',
            });
        } finally {
            setSendingEmail(false);
        }
    };

    const getSelectedJobStats = () => {
        return jobStats.find((job) => job.internship_id === parseInt(selectedJob));
    };

    const handleFilterChange = (filterName) => {
        setMatchFilters({ ...matchFilters, [filterName]: !matchFilters[filterName] });
    };

    const getFilteredCandidateCount = () => {
        if (!selectedJob || !getSelectedJobStats()) return 0;

        const stats = getSelectedJobStats();
        let count = 0;

        if (matchFilters.greatMatches) count += stats.great_matches;
        if (matchFilters.goodMatches) count += stats.good_matches;
        if (matchFilters.otherMatches) count += stats.bad_matches;

        return count;
    };

    return (
        <ProfileFrame
            title="Company profile"
            loading={loading}
            editing={editing}
            saving={saving}
            onEdit={() => setEditing(true)}
            onCancel={handleCancel}
            onSave={handleSave}
            notice={snackbar}
            onCloseNotice={() => setSnackbar({ ...snackbar, open: false })}
            after={
                <>
                    <JobEmailSection
                        jobStats={jobStats}
                        selectedJob={selectedJob}
                        setSelectedJob={setSelectedJob}
                        sendingEmail={sendingEmail}
                        setConfirmDialog={setConfirmDialog}
                        matchFilters={matchFilters}
                        getSelectedJobStats={getSelectedJobStats}
                        handleFilterChange={handleFilterChange}
                        getFilteredCandidateCount={getFilteredCandidateCount}
                    />
                    <ConfirmSendDialog
                        confirmDialog={confirmDialog}
                        setConfirmDialog={setConfirmDialog}
                        handleSendEmail={handleSendEmail}
                        getSelectedJobStats={getSelectedJobStats}
                        getFilteredCandidateCount={getFilteredCandidateCount}
                        mailingEmail={profile?.mailing_email || profile?.email}
                    />
                </>
            }
        >
            <CompanyProfileFields editing={editing} formData={formData} setFormData={setFormData} />
        </ProfileFrame>
    );
};

export default CompanyProfile;
