import CheckIcon from '@mui/icons-material/Check';
import { Box, Typography } from '@mui/material';
import { skillCount, splitSkills } from '../services/skills';
import { color } from '../theme';
import SkillTags from './ui/SkillTags';

/**
 * One internship in a list. With `ownSkills` it marks the required skills that person has.
 * `aside` holds the match score or status, and `actions` the buttons for this role.
 */
const InternshipRow = ({ internship, ownSkills, aside, actions }) => {
    const required = internship.required_skills || [];
    const { matched } = splitSkills(required, ownSkills);
    const facts = [internship.location, internship.duration, internship.stipend].filter(Boolean).join(', ');
    return (
        <Box
            component="li"
            sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 1fr) auto' },
                columnGap: 5,
                rowGap: 2,
                py: 2.75,
                borderBottom: `1px solid ${color.line}`,
            }}
        >
            <Box sx={{ minWidth: 0 }}>
                <Typography variant="h2">{internship.title}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                    {internship.company_name && (
                        <Box component="span" sx={{ color: color.ink, fontWeight: 600 }}>
                            {internship.company_name}
                        </Box>
                    )}
                    {internship.company_name && facts && '. '}
                    {facts}
                </Typography>
                {internship.description && (
                    <Typography
                        sx={{
                            mt: 1,
                            maxWidth: '72ch',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                        }}
                    >
                        {internship.description}
                    </Typography>
                )}
                {required.length > 0 && (
                    <Box sx={{ mt: 1.5 }}>
                        {ownSkills && (
                            <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.75 }}>
                                You have {skillCount(matched.length, required.length)}
                            </Typography>
                        )}
                        <SkillTags skills={required} matched={ownSkills && matched} label="Required skills" />
                    </Box>
                )}
            </Box>
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: { xs: 'row', md: 'column' },
                    flexWrap: 'wrap',
                    alignItems: { xs: 'center', md: 'flex-end' },
                    justifyContent: { xs: 'space-between', md: 'flex-start' },
                    gap: 1.5,
                }}
            >
                {aside}
                {actions && <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>{actions}</Box>}
            </Box>
        </Box>
    );
};

export const InternshipRows = ({ children }) => (
    <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, borderTop: `1px solid ${color.line}` }}>
        {children}
    </Box>
);

export const MatchScore = ({ score }) => (
    <Typography sx={{ fontSize: '1.375rem', fontWeight: 700, lineHeight: 1.2, letterSpacing: '-0.01em' }}>
        {Math.round(score)}%{' '}
        <Box component="span" sx={{ fontSize: '0.875rem', fontWeight: 400, letterSpacing: 0, color: color.muted }}>
            match
        </Box>
    </Typography>
);

/** Stands where the apply button was once a student has applied. */
export const AppliedMark = () => (
    <Typography
        variant="body2"
        sx={{ display: 'flex', alignItems: 'center', gap: 0.5, py: 1, fontWeight: 600, color: color.accent }}
    >
        <CheckIcon aria-hidden sx={{ fontSize: 17 }} />
        Applied
    </Typography>
);

export default InternshipRow;
