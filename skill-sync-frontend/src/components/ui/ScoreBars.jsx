import { Box, Typography } from '@mui/material';
import { color } from '../../theme';

const LABELS = { skills_match: 'Skills', experience_match: 'Experience', semantic_similarity: 'Resume text' };
const labelFor = (key) => LABELS[key] || key.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());

/** The parts of a match score, each as a labelled bar out of 100. The overall score is left to the caller. */
const ScoreBars = ({ scores }) => (
    <Box sx={{ display: 'grid', gap: 1.25 }}>
        {Object.entries(scores || {})
            .filter(([key, value]) => key !== 'overall_match' && typeof value === 'number')
            .map(([key, value]) => (
                <Box
                    key={key}
                    sx={{ display: 'grid', gridTemplateColumns: '7rem 1fr 2.25rem', gap: 1.5, alignItems: 'center' }}
                >
                    <Typography variant="body2">{labelFor(key)}</Typography>
                    <Box
                        role="meter"
                        aria-label={labelFor(key)}
                        aria-valuenow={Math.round(value)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        sx={{ height: 8, borderRadius: 4, background: color.line, overflow: 'hidden' }}
                    >
                        <Box sx={{ height: 1, width: `${Math.min(100, value)}%`, background: color.accent }} />
                    </Box>
                    <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'right' }}>
                        {Math.round(value)}
                    </Typography>
                </Box>
            ))}
    </Box>
);

export default ScoreBars;
