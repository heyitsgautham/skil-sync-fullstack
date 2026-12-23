import { Box, Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';

/** Confirmation dialogs for clearing the matching data and for reading every resume again. */
const AdminDialogs = ({
    clearChromaDialog,
    setClearChromaDialog,
    reindexDialog,
    setReindexDialog,
    systemStatus,
    handleClearChromaDB,
    handleReindexAllStudents,
}) => (
    <>
        <Dialog
            open={clearChromaDialog}
            onClose={() => setClearChromaDialog(false)}
            maxWidth="xs"
            fullWidth
            aria-labelledby="clear-title"
        >
            <DialogTitle id="clear-title">Clear all matching data?</DialogTitle>
            <DialogContent>
                <DialogContentText>
                    This deletes {(systemStatus?.matches?.total || 0).toLocaleString()} matches and the search data for{' '}
                    {(systemStatus?.resumes?.with_embeddings || 0).toLocaleString()} resumes. The resumes themselves
                    stay. You can&apos;t undo it, but refreshing matches builds the data again.
                </DialogContentText>
            </DialogContent>
            <DialogActions>
                <Button onClick={() => setClearChromaDialog(false)}>Cancel</Button>
                <Button onClick={handleClearChromaDB} variant="contained" color="error">
                    Clear matching data
                </Button>
            </DialogActions>
        </Dialog>

        <Dialog
            open={reindexDialog}
            onClose={() => setReindexDialog(false)}
            maxWidth="xs"
            fullWidth
            aria-labelledby="reindex-title"
        >
            <DialogTitle id="reindex-title">Read every resume again?</DialogTitle>
            <DialogContent>
                <DialogContentText component="div">
                    For each resume file on the server, this will:
                    <Box component="ul" sx={{ pl: 2.5, my: 1 }}>
                        <li>extract the text</li>
                        <li>read it with Gemini, which uses API credits</li>
                        <li>work out that student&apos;s matches again</li>
                    </Box>
                    It takes 2 to 5 minutes and runs in the background.
                </DialogContentText>
            </DialogContent>
            <DialogActions>
                <Button onClick={() => setReindexDialog(false)}>Cancel</Button>
                <Button onClick={handleReindexAllStudents} variant="contained">
                    Read every resume
                </Button>
            </DialogActions>
        </Dialog>
    </>
);

export default AdminDialogs;
