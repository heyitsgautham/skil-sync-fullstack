import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';

/** Confirms deleting an internship posting. */
const DeleteInternshipDialog = ({ deleteDialogOpen, setDeleteDialogOpen, internshipToDelete, handleDeleteConfirm }) => (
    <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        maxWidth="xs"
        fullWidth
        aria-labelledby="delete-internship-title"
    >
        <DialogTitle id="delete-internship-title">Delete {internshipToDelete?.title}?</DialogTitle>
        <DialogContent>
            <DialogContentText>
                This removes {internshipToDelete?.company_name || 'the company'}&apos;s posting, every application to it
                and all its matches. You can&apos;t undo it.
            </DialogContentText>
        </DialogContent>
        <DialogActions>
            <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleDeleteConfirm} variant="contained" color="error">
                Delete internship
            </Button>
        </DialogActions>
    </Dialog>
);

export default DeleteInternshipDialog;
