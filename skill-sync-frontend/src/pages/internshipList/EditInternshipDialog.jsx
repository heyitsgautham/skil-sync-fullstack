import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';

/** Edits an internship posting: title, description, location, duration, stipend and skills. */
const EditInternshipDialog = ({
    editDialogOpen,
    setEditDialogOpen,
    editFormData,
    setEditFormData,
    handleEditSubmit,
}) => {
    const field = (name, label, extra = {}) => (
        <TextField
            fullWidth
            margin="dense"
            label={label}
            value={editFormData[name]}
            onChange={(e) => setEditFormData({ ...editFormData, [name]: e.target.value })}
            {...extra}
        />
    );
    const skills = editFormData.required_skills;
    return (
        <Dialog
            open={editDialogOpen}
            onClose={() => setEditDialogOpen(false)}
            maxWidth="sm"
            fullWidth
            aria-labelledby="edit-internship-title"
        >
            <DialogTitle id="edit-internship-title">Edit internship</DialogTitle>
            <DialogContent>
                {field('title', 'Title', { required: true })}
                {field('description', 'Description', { required: true, multiline: true, rows: 5 })}
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, columnGap: 1.5 }}>
                    {field('location', 'Location')}
                    {field('duration', 'Duration')}
                    {field('stipend', 'Stipend')}
                </Box>
                {field('required_skills', 'Required skills', {
                    value: Array.isArray(skills) ? skills.join(', ') : skills,
                    helperText: 'Separate skills with commas',
                })}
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

export default EditInternshipDialog;
