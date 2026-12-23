import { useEffect, useState } from 'react';
import SearchIcon from '@mui/icons-material/Search';
import { Alert, Button, InputAdornment, TextField, Typography } from '@mui/material';
import Layout from '../components/Layout';
import Notice from '../components/ui/Notice';
import PageHeader from '../components/ui/PageHeader';
import RowsSkeleton from '../components/ui/RowsSkeleton';
import api from '../services/api';
import DeleteUserDialog from './manageUsers/DeleteUserDialog';
import EditUserDialog from './manageUsers/EditUserDialog';
import UsersTable from './manageUsers/UsersTable';

const ManageUsers = () => {
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [editFormData, setEditFormData] = useState({
        full_name: '',
        is_active: 1,
        anonymization_enabled: false,
    });
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: '',
        severity: 'success',
    });

    useEffect(() => {
        fetchUsers();
    }, []);

    useEffect(() => {
        if (searchTerm) {
            const filtered = users.filter(
                (user) =>
                    user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    user.role.toLowerCase().includes(searchTerm.toLowerCase()),
            );
            setFilteredUsers(filtered);
        } else {
            setFilteredUsers(users);
        }
    }, [searchTerm, users]);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await api.get('/auth/users');
            setUsers(response.data);
            setFilteredUsers(response.data);
            setError('');
        } catch (err) {
            console.error('Error fetching users:', err);
            setError(err.response?.data?.detail || 'Could not load users');
        } finally {
            setLoading(false);
        }
    };

    const handleEditClick = (user) => {
        setSelectedUser(user);
        setEditFormData({
            full_name: user.full_name,
            is_active: user.is_active !== undefined ? user.is_active : 1,
            anonymization_enabled: user.anonymization_enabled || false,
        });
        setEditDialogOpen(true);
    };

    const handleDeleteClick = (user) => {
        setSelectedUser(user);
        setDeleteDialogOpen(true);
    };

    const handleEditSubmit = async () => {
        try {
            // Anonymization only applies to companies, so other accounts leave it out.
            const { anonymization_enabled, ...updateData } = editFormData;
            if (selectedUser.role === 'company') {
                updateData.anonymization_enabled = anonymization_enabled;
            }
            await api.put(`/auth/users/${selectedUser.id}`, updateData);
            setSnackbar({
                open: true,
                message: 'User saved',
                severity: 'success',
            });
            setEditDialogOpen(false);
            fetchUsers();
        } catch (err) {
            console.error('Error updating user:', err);
            setSnackbar({
                open: true,
                message: err.response?.data?.detail || 'Failed to update user',
                severity: 'error',
            });
        }
    };

    const handleDeleteConfirm = async () => {
        try {
            await api.delete(`/auth/users/${selectedUser.id}`);
            setSnackbar({
                open: true,
                message: 'User deleted',
                severity: 'success',
            });
            setDeleteDialogOpen(false);
            fetchUsers();
        } catch (err) {
            console.error('Error deleting user:', err);
            setSnackbar({
                open: true,
                message: err.response?.data?.detail || 'Failed to delete user',
                severity: 'error',
            });
        }
    };

    const handleCloseSnackbar = () => {
        setSnackbar({ ...snackbar, open: false });
    };

    const getCurrentUserId = () => {
        // Get current user ID from localStorage or token
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        return user.id;
    };

    const getAdminCount = () => {
        return users.filter((u) => u.role === 'admin').length;
    };

    const canDeleteUser = (user) => {
        const currentUserId = getCurrentUserId();

        // Cannot delete yourself
        if (user.id === currentUserId) {
            return { allowed: false, reason: "You can't delete your own account" };
        }

        // Cannot delete last admin
        if (user.role === 'admin' && getAdminCount() <= 1) {
            return { allowed: false, reason: "You can't delete the last admin" };
        }

        return { allowed: true, reason: '' };
    };

    return (
        <Layout>
            <PageHeader title="Users" />
            {error && (
                <Alert
                    severity="error"
                    action={
                        <Button color="inherit" size="small" onClick={fetchUsers}>
                            Try again
                        </Button>
                    }
                    sx={{ mb: 2 }}
                >
                    {error}
                </Alert>
            )}
            {loading ? (
                <RowsSkeleton rows={8} height={44} />
            ) : (
                <>
                    <TextField
                        fullWidth
                        size="small"
                        type="search"
                        placeholder="Search by name, email or role"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        sx={{ maxWidth: 460, mb: 2 }}
                        slotProps={{
                            htmlInput: { 'aria-label': 'Search users' },
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon fontSize="small" />
                                    </InputAdornment>
                                ),
                            },
                        }}
                    />
                    <Typography variant="body2" color="text.secondary" role="status" sx={{ mb: 1 }}>
                        {filteredUsers.length} {filteredUsers.length === 1 ? 'user' : 'users'}
                    </Typography>
                    <UsersTable
                        filteredUsers={filteredUsers}
                        handleEditClick={handleEditClick}
                        handleDeleteClick={handleDeleteClick}
                        canDeleteUser={canDeleteUser}
                    />
                </>
            )}
            <EditUserDialog
                editDialogOpen={editDialogOpen}
                setEditDialogOpen={setEditDialogOpen}
                selectedUser={selectedUser}
                editFormData={editFormData}
                setEditFormData={setEditFormData}
                handleEditSubmit={handleEditSubmit}
            />
            <DeleteUserDialog
                deleteDialogOpen={deleteDialogOpen}
                setDeleteDialogOpen={setDeleteDialogOpen}
                selectedUser={selectedUser}
                handleDeleteConfirm={handleDeleteConfirm}
            />
            <Notice {...snackbar} onClose={handleCloseSnackbar} />
        </Layout>
    );
};

export default ManageUsers;
