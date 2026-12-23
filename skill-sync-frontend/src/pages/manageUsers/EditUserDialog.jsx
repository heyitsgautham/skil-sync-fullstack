import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    FormControlLabel,
    FormHelperText,
    InputLabel,
    MenuItem,
    Select,
    Switch,
    TextField,
    Typography,
} from '@mui/material';

/** Edits one account: its name, a student's visibility or whether a company sees names. */
const EditUserDialog = ({
    editDialogOpen,
    setEditDialogOpen,
    selectedUser,
    editFormData,
    setEditFormData,
    handleEditSubmit,
}) => {
    const role = selectedUser?.role?.toLowerCase();
    const set = (field, value) => setEditFormData({ ...editFormData, [field]: value });
    return (
        <Dialog
            open={editDialogOpen}
            onClose={() => setEditDialogOpen(false)}
            maxWidth="xs"
            fullWidth
            aria-labelledby="edit-user-title"
        >
            <DialogTitle id="edit-user-title">Edit user</DialogTitle>
            <DialogContent>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    {selectedUser?.email}. {role?.replace(/^./, (letter) => letter.toUpperCase())} accounts stay {role}{' '}
                    accounts.
                </Typography>
                <TextField
                    fullWidth
                    margin="dense"
                    label="Full name"
                    value={editFormData.full_name}
                    onChange={(e) => set('full_name', e.target.value)}
                />
                {role === 'student' && (
                    <FormControl sx={{ mt: 1.5 }}>
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={editFormData.is_active === 1}
                                    onChange={(e) => set('is_active', e.target.checked ? 1 : 0)}
                                />
                            }
                            label="Account active"
                        />
                        <FormHelperText sx={{ mx: 0 }}>
                            When this is off, the student can't log in and no company sees them.
                        </FormHelperText>
                    </FormControl>
                )}
                {role === 'company' && (
                    <FormControl sx={{ mt: 1.5 }}>
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={editFormData.anonymization_enabled}
                                    onChange={(e) => set('anonymization_enabled', e.target.checked)}
                                />
                            }
                            label="Hide names and contact details"
                        />
                        <FormHelperText sx={{ mx: 0 }}>
                            The company compares people by skills alone, and opens resumes with personal details
                            removed.
                        </FormHelperText>
                    </FormControl>
                )}
                {role === 'admin' && (
                    <FormControl fullWidth margin="dense">
                        <InputLabel id="edit-user-status-label">Status</InputLabel>
                        <Select
                            labelId="edit-user-status-label"
                            label="Status"
                            value={editFormData.is_active}
                            onChange={(e) => set('is_active', e.target.value)}
                        >
                            <MenuItem value={1}>Active</MenuItem>
                            <MenuItem value={0}>Inactive</MenuItem>
                        </Select>
                    </FormControl>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleEditSubmit} variant="contained">
                    Save changes
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default EditUserDialog;
