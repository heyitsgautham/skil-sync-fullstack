import { useCallback, useEffect, useState } from 'react';
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Link,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
} from '@mui/material';
import axios from 'axios';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../services/apiConfig';
import RowsSkeleton from './ui/RowsSkeleton';

const REASONS = {
    same_mobile: 'Same phone number',
    same_linkedin: 'Same LinkedIn profile',
    same_github: 'Same GitHub profile',
};

/** Candidates who share a phone number or profile, side by side, so a company can tell a duplicate from a mistake. */
const FlaggedCandidatesModal = ({ open, onClose, candidateId, flaggedWith, flagReasons }) => {
    const [loading, setLoading] = useState(false);
    const [candidatesData, setcandidatesData] = useState([]);

    // Helper function to normalize URLs
    const normalizeUrl = (url) => {
        if (!url) return null;

        // Trim whitespace
        url = url.trim();

        // If URL already has protocol, return as-is
        if (url.startsWith('http://') || url.startsWith('https://')) {
            return url;
        }

        // Add https:// protocol
        return `https://${url}`;
    };

    const fetchFlaggedCandidatesDetails = useCallback(async () => {
        setLoading(true);
        try {
            // Collect all unique candidate IDs (current + all flagged with)
            const allCandidateIds = new Set();
            allCandidateIds.add(candidateId);

            // Add all candidates flagged with this one
            Object.values(flaggedWith).forEach((candidatesList) => {
                candidatesList.forEach((id) => allCandidateIds.add(id));
            });

            const candidateIdsStr = Array.from(allCandidateIds).join(',');

            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_BASE_URL}/filter/flagged-candidates-details`, {
                params: { candidate_ids: candidateIdsStr },
                headers: { Authorization: `Bearer ${token}` },
            });

            setcandidatesData(response.data.candidates || []);
        } catch (error) {
            console.error('Error fetching flagged candidates details:', error);
            toast.error('Failed to load candidate details');
        } finally {
            setLoading(false);
        }
    }, [candidateId, flaggedWith]);

    useEffect(() => {
        if (open && candidateId && flaggedWith) {
            fetchFlaggedCandidatesDetails();
        }
    }, [open, candidateId, flaggedWith, fetchFlaggedCandidatesDetails]);

    // Group candidates by flag reasons
    const groupCandidatesByReason = () => {
        const groups = {};

        flagReasons.forEach((reason) => {
            if (!groups[reason]) {
                groups[reason] = [];
            }

            // Find the current candidate data
            const currentCandidate = candidatesData.find((c) => c.candidate_id === candidateId);
            if (currentCandidate) {
                groups[reason].push(currentCandidate);

                // Add candidates flagged with this one for this reason
                const flaggedWithIds = flaggedWith[reason] || [];
                flaggedWithIds.forEach((flaggedId) => {
                    const flaggedCandidate = candidatesData.find((c) => c.candidate_id === flaggedId);
                    if (flaggedCandidate && !groups[reason].some((c) => c.candidate_id === flaggedId)) {
                        groups[reason].push(flaggedCandidate);
                    }
                });
            }
        });

        return groups;
    };

    const groupedCandidates = loading ? {} : groupCandidatesByReason();

    const profile = (url) =>
        url ? (
            <Link href={normalizeUrl(url)} target="_blank" rel="noopener noreferrer">
                View profile
            </Link>
        ) : (
            'None'
        );

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth aria-labelledby="flagged-title">
            <DialogTitle id="flagged-title">Possible duplicates</DialogTitle>
            <DialogContent>
                <Typography color="text.secondary">
                    These candidates gave the same contact details. It can be one person applying twice, or a typing
                    mistake.
                </Typography>
                {loading && (
                    <Box sx={{ mt: 2 }}>
                        <RowsSkeleton rows={3} height={44} />
                    </Box>
                )}
                {Object.entries(groupedCandidates).map(([reason, candidates]) => (
                    <Box key={reason} sx={{ mt: 3 }}>
                        <Typography variant="h3">{REASONS[reason] || reason}</Typography>
                        <Typography variant="body2" color="text.secondary">
                            {candidates.length} candidates
                        </Typography>
                        <TableContainer>
                            <Table size="small" sx={{ mt: 1, minWidth: 620 }}>
                                <TableHead>
                                    <TableRow>
                                        {['Name', 'Email', 'Phone', 'LinkedIn', 'GitHub'].map((heading) => (
                                            <TableCell key={heading}>{heading}</TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {candidates.map((candidate) => (
                                        <TableRow
                                            key={candidate.candidate_id}
                                            selected={candidate.candidate_id === candidateId}
                                        >
                                            <TableCell>
                                                <Box component="span" sx={{ fontWeight: 600 }}>
                                                    {candidate.candidate_name}
                                                </Box>
                                                {candidate.candidate_id === candidateId && ' (this one)'}
                                            </TableCell>
                                            <TableCell>{candidate.email}</TableCell>
                                            <TableCell>{candidate.phone || 'None'}</TableCell>
                                            <TableCell>{profile(candidate.linkedin_url)}</TableCell>
                                            <TableCell>{profile(candidate.github_url)}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Box>
                ))}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} variant="contained">
                    Close
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default FlaggedCandidatesModal;
