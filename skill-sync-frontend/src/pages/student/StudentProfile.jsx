import { useCallback, useEffect, useState } from 'react';
import { TextField } from '@mui/material';
import ProfileFrame from '../../components/ProfileFrame';
import { API_BASE_URL } from '../../services/apiConfig';
import { responseErrorMessage } from '../../services/apiErrors';
import authService from '../../services/authService';

/** A student's own details, which companies see next to their resume. */
const StudentProfile = () => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

    const [formData, setFormData] = useState({
        full_name: '',
        phone: '',
        linkedin_url: '',
        github_url: '',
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
            setProfile(data);
            setFormData({
                full_name: data.full_name || '',
                phone: data.phone || '',
                linkedin_url: data.linkedin_url || '',
                github_url: data.github_url || '',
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

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    const handleSave = async () => {
        setSaving(true);
        try {
            const response = await fetch(`${API_BASE_URL}/profile/me`, {
                method: 'PUT',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData),
            });

            if (!response.ok) {
                throw new Error(await responseErrorMessage(response, 'Failed to update profile'));
            }

            const data = await response.json();

            authService.updateCurrentUser({ full_name: data.full_name, email: data.email });
            setProfile(data);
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
            full_name: profile.full_name || '',
            phone: profile.phone || '',
            linkedin_url: profile.linkedin_url || '',
            github_url: profile.github_url || '',
        });
        setEditing(false);
    };

    const field = (name, label, extra = {}) => (
        <TextField
            fullWidth
            label={label}
            value={formData[name]}
            onChange={(e) => setFormData({ ...formData, [name]: e.target.value })}
            disabled={!editing}
            {...extra}
        />
    );

    return (
        <ProfileFrame
            title="Profile"
            description="Companies see these details next to your resume."
            loading={loading}
            editing={editing}
            saving={saving}
            onEdit={() => setEditing(true)}
            onCancel={handleCancel}
            onSave={handleSave}
            notice={snackbar}
            onCloseNotice={() => setSnackbar({ ...snackbar, open: false })}
        >
            {field('full_name', 'Full name', { autoComplete: 'name' })}
            <TextField
                fullWidth
                label="Email"
                value={profile?.email || ''}
                disabled
                helperText="This can't be changed"
            />
            {field('phone', 'Phone', { type: 'tel', autoComplete: 'tel', sx: { gridColumn: { sm: '1 / -1' } } })}
            {field('linkedin_url', 'LinkedIn', { type: 'url' })}
            {field('github_url', 'GitHub', { type: 'url' })}
        </ProfileFrame>
    );
};

export default StudentProfile;
