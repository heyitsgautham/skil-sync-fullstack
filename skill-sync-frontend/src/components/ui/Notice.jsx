import { Alert, Snackbar } from '@mui/material';

/** The short message at the bottom of the screen after an action succeeds or fails. */
const Notice = ({ open, message, severity = 'info', onClose }) => (
    <Snackbar
        open={open}
        autoHideDuration={6000}
        onClose={onClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
        <Alert onClose={onClose} severity={severity} variant="filled" sx={{ width: '100%' }}>
            {message}
        </Alert>
    </Snackbar>
);

export default Notice;
