import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';

const LOSSES = {
    student: 'their resumes, applications and matches',
    company: 'its internships, every application to them and their matches',
    admin: 'their admin access',
};

/** Confirms deleting one account and says what goes with it. */
const DeleteUserDialog = ({ deleteDialogOpen, setDeleteDialogOpen, selectedUser, handleDeleteConfirm }) => (
    <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        maxWidth="xs"
        fullWidth
        aria-labelledby="delete-user-title"
    >
        <DialogTitle id="delete-user-title">Delete {selectedUser?.full_name}?</DialogTitle>
        <DialogContent>
            <DialogContentText>
                This deletes the account {selectedUser?.email} with {LOSSES[selectedUser?.role?.toLowerCase()]}. You
                can&apos;t undo it.
            </DialogContentText>
        </DialogContent>
        <DialogActions>
            <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleDeleteConfirm} variant="contained" color="error">
                Delete user
            </Button>
        </DialogActions>
    </Dialog>
);

export default DeleteUserDialog;
