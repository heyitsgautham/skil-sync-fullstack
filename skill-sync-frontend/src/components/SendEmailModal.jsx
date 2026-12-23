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
    // After a partial delivery the draft goes on for the people it missed, wherever the page behind it is by then
    const [missed, setMissed] = useState(null);
    const recipientsLeft = missed || selectedCandidates;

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
                    candidate_ids: recipientsLeft.map((c) => c.student_id),
                    subject: subject,
                    message: message,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                setSendResult({ severity: 'error', text: data.detail || 'Failed to send emails' });
                return;
            }
            const failedIds = (data.details || []).filter((d) => d.status !== 'sent').map((d) => d.candidate_id);
            const reached = data.emails_sent > 0 ? recipientsLeft.filter((c) => !failedIds.includes(c.student_id)) : [];
            const left = recipientsLeft.filter((c) => !reached.includes(c));
            onSendComplete?.(reached.map((c) => c.student_id));
            if (left.length === 0) {
                setSendResult({ severity: 'success', text: `Sent ${data.emails_sent}.`, done: true });
                return;
            }
            setMissed(left);
            setSendResult(
                reached.length === 0
                    ? { severity: 'error', text: 'None of the emails went through. Try again in a minute.' }
                    : {
                          severity: 'warning',
                          text: `Sent ${reached.length}. The people listed here did not get it. Your message is still here to send again.`,
                      },
            );
        } catch (error) {
            console.error('Error sending emails:', error);
            setSendResult({ severity: 'error', text: 'Network error: Failed to send emails' });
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
            setMissed(null);
            onClose();
        }
    };

    const count = recipientsLeft.length;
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
                    {recipientsLeft.map((candidate) => (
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
                    <Alert severity={sendResult.severity} sx={{ mt: 1.5 }}>
                        {sendResult.text}
                    </Alert>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose} disabled={sending}>
                    {sendResult?.done ? 'Close' : 'Cancel'}
                </Button>
                {!sendResult?.done && (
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
