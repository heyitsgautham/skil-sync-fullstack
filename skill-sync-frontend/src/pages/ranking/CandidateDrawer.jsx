import {
    ChevronLeft as PreviousIcon,
    ChevronRight as NextIcon,
    Close as CloseIcon,
    GitHub as GitHubIcon,
    LinkedIn as LinkedInIcon,
} from '@mui/icons-material';
import { Alert, Box, Button, Drawer, IconButton, Typography } from '@mui/material';
import ScoreBars from '../../components/ui/ScoreBars';
import SkillTags from '../../components/ui/SkillTags';
import { applicationStatus } from '../../services/applicationStatus';
import { experienceText, skillCount } from '../../services/skills';
import { color } from '../../theme';
import { ensureHttpProtocol } from './useIntelligentRanking';

const Section = ({ title, children }) => (
    <Box component="section" sx={{ mt: 3.5 }}>
        <Typography variant="h3" component="h3" sx={{ mb: 1.25 }}>
            {title}
        </Typography>
        {children}
    </Box>
);

/** One candidate in full, beside the grid: skills had and lacked, how the score adds up, and what to do next. */
const CandidateDrawer = ({
    candidate,
    onClose,
    onMove,
    position,
    total,
    anonymized,
    onViewResume,
    onEmail,
    onOpenFlag,
}) => {
    if (!candidate) return null;
    const details = candidate.match_details || {};
    const matched = details.matched_required_skills || [];
    const required = [...matched, ...(details.missing_required_skills || [])];
    const preferredMatched = details.matched_preferred_skills || [];
    const preferred = [...preferredMatched, ...(details.missing_preferred_skills || [])];
    const asked = new Set([...required, ...preferred]);
    const others = (candidate.skills || []).filter((skill) => !asked.has(skill));
    const links = anonymized
        ? []
        : [
              ['GitHub', candidate.github_url, <GitHubIcon key="g" />],
              ['LinkedIn', candidate.linkedin_url, <LinkedInIcon key="l" />],
          ].filter(([, url]) => url);

    return (
        <Drawer
            anchor="right"
            open
            onClose={onClose}
            slotProps={{
                paper: {
                    role: 'dialog',
                    'aria-modal': true,
                    'aria-labelledby': 'candidate-name',
                    sx: { width: { xs: '100%', sm: 500 }, px: { xs: 2.5, sm: 4 }, py: 2.5 },
                },
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mx: -1, mb: 1.5 }}>
                <IconButton aria-label="Previous candidate" disabled={position <= 1} onClick={() => onMove(-1)}>
                    <PreviousIcon />
                </IconButton>
                <IconButton aria-label="Next candidate" disabled={position >= total} onClick={() => onMove(1)}>
                    <NextIcon />
                </IconButton>
                <Typography variant="body2" color="text.secondary">
                    {position} of {total}
                </Typography>
                <IconButton aria-label="Close" onClick={onClose} sx={{ ml: 'auto' }}>
                    <CloseIcon />
                </IconButton>
            </Box>

            <Typography variant="h1" component="h2" id="candidate-name">
                {candidate.displayName}
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                {[
                    candidate.personal_info?.location,
                    experienceText(candidate.total_experience_years).toLowerCase(),
                    candidate.has_applied ? applicationStatus(candidate.application_status).label : 'Not applied',
                ]
                    .filter(Boolean)
                    .join(', ')}
            </Typography>

            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2 }}>
                <Button variant="contained" onClick={() => onViewResume(candidate)}>
                    View resume
                </Button>
                <Button variant="outlined" onClick={() => onEmail(candidate)}>
                    Email
                </Button>
                {links.map(([name, url, icon]) => (
                    <Button
                        key={name}
                        variant="outlined"
                        startIcon={icon}
                        href={ensureHttpProtocol(url)}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        {name}
                    </Button>
                ))}
            </Box>

            {candidate.is_flagged && (
                <Alert
                    severity="warning"
                    sx={{ mt: 2.5 }}
                    action={
                        !anonymized && (
                            <Button color="inherit" size="small" onClick={() => onOpenFlag(candidate)}>
                                Compare
                            </Button>
                        )
                    }
                >
                    {candidate.flag_reason_text} as another candidate
                </Alert>
            )}

            {required.length > 0 && (
                <Section title={`Has ${matched.length} of the ${required.length} skills you asked for`}>
                    <SkillTags skills={required} matched={matched} label="Required skills" />
                </Section>
            )}
            {preferred.length > 0 && (
                <Section title={`Has ${skillCount(preferredMatched.length, preferred.length)} you'd prefer`}>
                    <SkillTags skills={preferred} matched={preferredMatched} label="Preferred skills" />
                </Section>
            )}

            <Section title={`How the ${Math.round(candidate.match_score)}% match adds up`}>
                <ScoreBars scores={candidate.component_scores} />
                {candidate.scoring_breakdown?.has_tailored && (
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                        Applied with a resume written for this internship. {candidate.scoring_breakdown.final_weight}
                    </Typography>
                )}
            </Section>

            {others.length > 0 && (
                <Section title="Also knows">
                    <Typography sx={{ color: color.ink }}>{others.join(', ')}</Typography>
                </Section>
            )}
        </Drawer>
    );
};

export default CandidateDrawer;
