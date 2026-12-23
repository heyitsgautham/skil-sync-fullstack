import {
    Box,
    Button,
    Checkbox,
    FormControl,
    FormControlLabel,
    FormGroup,
    FormLabel,
    InputLabel,
    MenuItem,
    Select,
    Typography,
} from '@mui/material';
import { color } from '../../../theme';

/** Emails the company a spreadsheet of one internship's candidates, by how well they match. */
const JobEmailSection = ({
    jobStats,
    selectedJob,
    setSelectedJob,
    sendingEmail,
    setConfirmDialog,
    matchFilters,
    getSelectedJobStats,
    handleFilterChange,
    getFilteredCandidateCount,
}) => {
    const stats = getSelectedJobStats();
    const count = getFilteredCandidateCount();
    const bucket = (name, label, size) => (
        <FormControlLabel
            control={<Checkbox checked={matchFilters[name]} onChange={() => handleFilterChange(name)} />}
            label={`${label}, ${size || 0}`}
        />
    );
    return (
        <Box component="section" sx={{ mt: 5, pt: 4, borderTop: `1px solid ${color.line}` }}>
            <Typography variant="h2">Email a candidate report</Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5, mb: 2.5 }}>
                Sends you the ranking for one internship as CSV and Excel files.
            </Typography>
            <FormControl fullWidth disabled={sendingEmail || jobStats.length === 0}>
                <InputLabel id="report-job-label">Internship</InputLabel>
                <Select
                    labelId="report-job-label"
                    label="Internship"
                    value={selectedJob}
                    onChange={(e) => setSelectedJob(e.target.value)}
                >
                    {jobStats.map((job) => (
                        <MenuItem key={job.internship_id} value={job.internship_id}>
                            {job.internship_title} ({job.total_applicants} candidates)
                        </MenuItem>
                    ))}
                </Select>
            </FormControl>
            {selectedJob && (
                <FormControl component="fieldset" sx={{ mt: 2.5, display: 'block' }}>
                    <FormLabel component="legend">Who to include</FormLabel>
                    <FormGroup>
                        {bucket('greatMatches', 'Strong matches, 80% and up', stats?.great_matches)}
                        {bucket('goodMatches', 'Good matches, 60 to 79%', stats?.good_matches)}
                        {bucket('otherMatches', 'Everyone else', stats?.bad_matches)}
                    </FormGroup>
                </FormControl>
            )}
            <Button
                variant="contained"
                onClick={() => setConfirmDialog(true)}
                disabled={!selectedJob || sendingEmail || count === 0}
                sx={{ mt: 2.5 }}
            >
                {sendingEmail ? 'Sending' : selectedJob ? `Send report on ${count}` : 'Send report'}
            </Button>
        </Box>
    );
};

export default JobEmailSection;
