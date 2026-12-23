import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';
import SkillTags from '../../components/ui/SkillTags';

/** "Posted 23 Dec 2026" for a valid timestamp, and nothing when the date is missing or unreadable. */
const postedOn = (createdAt) => {
    const date = createdAt ? new Date(createdAt) : null;
    if (!date || Number.isNaN(date.getTime())) return '';
    return `Posted ${date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`;
};

const Part = ({ title, children }) => (
    <Box sx={{ mt: 3 }}>
        <Typography variant="h3" sx={{ mb: 0.75 }}>
            {title}
        </Typography>
        {children}
    </Box>
);

/** Every field of one internship, with a way to edit it for the people who can. */
const InternshipDetailsDialog = ({
    detailsDialogOpen,
    setDetailsDialogOpen,
    selectedInternship: internship,
    canEdit,
    handleEditClick,
}) => {
    if (!internship) return null;
    const facts = [internship.company_name, internship.location, internship.duration, internship.stipend];
    const hasExperience = internship.min_experience != null || internship.max_experience != null;
    return (
        <Dialog
            open={detailsDialogOpen}
            onClose={() => setDetailsDialogOpen(false)}
            maxWidth="sm"
            fullWidth
            aria-labelledby="internship-details-title"
        >
            <DialogTitle id="internship-details-title">{internship.title}</DialogTitle>
            <DialogContent>
                <Typography color="text.secondary">{facts.filter(Boolean).join(', ')}</Typography>
                <Typography sx={{ mt: 2, whiteSpace: 'pre-wrap' }}>{internship.description}</Typography>
                {internship.required_skills?.length > 0 && (
                    <Part title="Required skills">
                        <SkillTags skills={internship.required_skills} label="Required skills" />
                    </Part>
                )}
                {internship.preferred_skills?.length > 0 && (
                    <Part title="Preferred skills">
                        <SkillTags skills={internship.preferred_skills} label="Preferred skills" />
                    </Part>
                )}
                {hasExperience && (
                    <Part title="Experience">
                        <Typography>
                            {internship.min_experience || 0} to {internship.max_experience || 0} years
                        </Typography>
                    </Part>
                )}
                {internship.required_education && (
                    <Part title="Education">
                        <Typography>{internship.required_education}</Typography>
                    </Part>
                )}
                <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>
                    {[postedOn(internship.created_at), internship.is_active ? 'Open' : 'Closed']
                        .filter(Boolean)
                        .join('. ')}
                </Typography>
            </DialogContent>
            <DialogActions>
                <Button onClick={() => setDetailsDialogOpen(false)}>Close</Button>
                {canEdit && (
                    <Button
                        variant="contained"
                        onClick={() => {
                            setDetailsDialogOpen(false);
                            handleEditClick(internship);
                        }}
                    >
                        Edit internship
                    </Button>
                )}
            </DialogActions>
        </Dialog>
    );
};

export default InternshipDetailsDialog;
