import { useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField,
    Typography,
} from '@mui/material';
import { API_BASE_URL } from '../services/apiConfig';

/** Write one message and send it to each chosen candidate separately. */
const SendEmailModal = ({ open, onClose, selectedCandidates, internshipTitle, internshipId, onSendComplete }) => {
    const [subject, setSubject] = useState(`Congratulations! Next Round - ${internshipTitle}`);
    const [message, setMessage] = useState(
        `We are pleased to inform you that you have been selected for the next round of our recruitment process.\n\nWe were impressed with your profile and believe you would be a great fit for this position. We will reach out to you shortly with further details about the next steps.\n\nLooking forward to meeting you!\n\nBest regards`,
    );
    const [sending, setSending] = useState(false);
    const [sendResult, setSendResult] = useState(null);

    const handleSend = async () => {
        setSending(true);
        setSendResult(null);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_BASE_URL}/candidate-emails/send-to-candidates`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    internship_id: internshipId,
                    candidate_ids: selectedCandidates.map((c) => c.student_id),
                    subject: subject,
                    message: message,
                }),
            });

            const data = await response.json();

            if (response.ok && data.emails_sent > 0) {
                const failedIds = (data.details || [])
                    .filter((detail) => detail.status !== 'sent')
                    .map((detail) => detail.candidate_id);
                setSendResult({
                    success: true,
                    data: data,
                    failed: selectedCandidates.filter((c) => failedIds.includes(c.student_id)),
                });

                onSendComplete?.(selectedCandidates.map((c) => c.student_id).filter((id) => !failedIds.includes(id)));
            } else {
                setSendResult({
                    success: false,
                    error: response.ok
                        ? 'None of the emails went through. Try again in a minute.'
                        : data.detail || 'Failed to send emails',
                });
            }
        } catch (error) {
            console.error('Error sending emails:', error);
            setSendResult({
                success: false,
                error: 'Network error: Failed to send emails',
            });
        } finally {
            setSending(false);
        }
    };

    const handleClose = () => {
        if (!sending) {
            setSubject(`Congratulations! Next Round - ${internshipTitle}`);
            setMessage(
                `We are pleased to inform you that you have been selected for the next round of our recruitment process.\n\nWe were impressed with your profile and believe you would be a great fit for this position. We will reach out to you shortly with further details about the next steps.\n\nLooking forward to meeting you!\n\nBest regards`,
            );
            setSendResult(null);
            onClose();
        }
    };

    const count = selectedCandidates.length;
    const recipients = `${count} ${count === 1 ? 'candidate' : 'candidates'}`;

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth aria-labelledby="send-email-title">
            <DialogTitle id="send-email-title">Email {recipients}</DialogTitle>
            <DialogContent>
                <Typography variant="body2" color="text.secondary">
                    Each person gets their own copy and can't see who else you wrote to.
                </Typography>
                <Box
                    component="ul"
                    aria-label="Recipients"
                    tabIndex={count > 5 ? 0 : undefined}
                    sx={{ listStyle: 'none', p: 0, my: 2, maxHeight: 132, overflowY: 'auto' }}
                >
                    {selectedCandidates.map((candidate) => (
                        <Box
                            component="li"
                            key={candidate.candidate_id}
                            sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 0.5 }}
                        >
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                {candidate.displayName ?? candidate.candidate_name}
                            </Typography>
                            {candidate.match_score != null && (
                                <Typography variant="body2" color="text.secondary">
                                    {Math.round(candidate.match_score)}% match
                                </Typography>
                            )}
                        </Box>
                    ))}
                </Box>
                <TextField
                    fullWidth
                    required
                    label="Subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    disabled={sending}
                    margin="dense"
                />
                <TextField
                    fullWidth
                    required
                    multiline
                    rows={8}
                    label="Message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    disabled={sending}
                    margin="dense"
                />
                {sendResult && (
                    <Alert
                        severity={
                            !sendResult.success ? 'error' : sendResult.data.failed_emails > 0 ? 'warning' : 'success'
                        }
                        sx={{ mt: 1.5 }}
                    >
                        {sendResult.success
                            ? `Sent ${sendResult.data.emails_sent}.` +
                              (sendResult.data.failed_emails > 0
                                  ? ` ${sendResult.data.failed_emails} did not go through: ${sendResult.failed.map((c) => c.displayName ?? c.candidate_name).join(', ')}. Anyone it missed stays selected.`
                                  : '')
                            : sendResult.error}
                    </Alert>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose} disabled={sending}>
                    {sendResult?.success ? 'Close' : 'Cancel'}
                </Button>
                {!sendResult?.success && (
                    <Button
                        variant="contained"
                        onClick={handleSend}
                        disabled={sending || !subject.trim() || !message.trim()}
                    >
                        {sending ? 'Sending' : `Send to ${recipients}`}
                    </Button>
                )}
            </DialogActions>
        </Dialog>
    );
};

export default SendEmailModal;
