import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material';

/** Confirms sending the candidate report before it goes out. */
const ConfirmSendDialog = ({
    confirmDialog,
    setConfirmDialog,
    handleSendEmail,
    getSelectedJobStats,
    getFilteredCandidateCount,
    mailingEmail,
}) => (
    <Dialog
        open={confirmDialog}
        onClose={() => setConfirmDialog(false)}
        maxWidth="xs"
        fullWidth
        aria-labelledby="send-report-title"
    >
        <DialogTitle id="send-report-title">Send this report?</DialogTitle>
        <DialogContent>
            <DialogContentText>
                {getFilteredCandidateCount()} candidates for {getSelectedJobStats()?.internship_title}, as CSV and Excel
                files{mailingEmail && <>, to {mailingEmail}</>}.
            </DialogContentText>
        </DialogContent>
        <DialogActions>
            <Button onClick={() => setConfirmDialog(false)}>Cancel</Button>
            <Button onClick={handleSendEmail} variant="contained" autoFocus>
                Send report
            </Button>
        </DialogActions>
    </Dialog>
);

export default ConfirmSendDialog;
