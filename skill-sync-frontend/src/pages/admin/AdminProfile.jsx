import { useCallback, useEffect, useState } from 'react';
import { TextField } from '@mui/material';
import ProfileFrame from '../../components/ProfileFrame';
import { API_BASE_URL } from '../../services/apiConfig';
import { responseErrorMessage } from '../../services/apiErrors';
import authService from '../../services/authService';

/** An admin's own details. */
const AdminProfile = () => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

    const [formData, setFormData] = useState({
        full_name: '',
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
        });
        setEditing(false);
    };

    return (
        <ProfileFrame
            title="Profile"
            description="Admins manage users, internships and matching for everyone."
            loading={loading}
            editing={editing}
            saving={saving}
            onEdit={() => setEditing(true)}
            onCancel={handleCancel}
            onSave={handleSave}
            notice={snackbar}
            onCloseNotice={() => setSnackbar({ ...snackbar, open: false })}
        >
            <TextField
                fullWidth
                label="Full name"
                autoComplete="name"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                disabled={!editing}
            />
            <TextField
                fullWidth
                label="Email"
                value={profile?.email || ''}
                disabled
                helperText="This can't be changed"
            />
        </ProfileFrame>
    );
};

export default AdminProfile;
