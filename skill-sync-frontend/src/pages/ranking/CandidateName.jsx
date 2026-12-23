import WarningIcon from '@mui/icons-material/WarningAmber';
import { Box, ButtonBase, Typography } from '@mui/material';
import { experienceText } from '../../services/skills';

/** A candidate's name as the way into their detail, with experience and any duplicate warning under it. */
const CandidateName = ({ candidate, anonymized, onOpen, onOpenFlag }) => (
    <Box sx={{ minWidth: 0 }}>
        <ButtonBase
            onClick={() => onOpen(candidate)}
            sx={{
                fontSize: '0.9375rem',
                fontWeight: 600,
                textAlign: 'left',
                borderRadius: 0.5,
                '&:hover': { textDecoration: 'underline', textUnderlineOffset: '0.18em' },
            }}
        >
            {candidate.displayName}
        </ButtonBase>
        <Typography color="text.secondary" sx={{ fontSize: '0.8125rem', lineHeight: 1.4 }}>
            {[candidate.personal_info?.location, experienceText(candidate.total_experience_years).toLowerCase()]
                .filter(Boolean)
                .join(', ')}
            {candidate.scoring_breakdown?.has_tailored && ', tailored resume'}
        </Typography>
        {candidate.is_flagged && (
            <ButtonBase
                onClick={() => onOpenFlag(candidate)}
                disabled={anonymized}
                sx={{
                    mt: 0.25,
                    gap: 0.5,
                    fontSize: '0.8125rem',
                    fontWeight: 500,
                    color: 'warning.main',
                    borderRadius: 0.5,
                    '&:hover': { textDecoration: 'underline', textUnderlineOffset: '0.18em' },
                }}
            >
                <WarningIcon aria-hidden sx={{ fontSize: 15 }} />
                {candidate.flag_reason_text}
            </ButtonBase>
        )}
    </Box>
);

export default CandidateName;
