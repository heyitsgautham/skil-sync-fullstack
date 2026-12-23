import { Box, Chip, Typography } from '@mui/material';

/** Which filters are narrowing the list, and how many candidates that leaves. */
const ActiveFilters = ({ filters, totalCandidates, totalBeforeFilter }) => {
    const formatExperience = (years) => {
        const months = Math.round(years * 12);
        if (months >= 12) {
            const fullYears = Math.floor(months / 12);
            const remainingMonths = months % 12;
            if (remainingMonths === 0) {
                return `${fullYears}y`;
            }
            return `${fullYears}y ${remainingMonths}m`;
        }
        return `${months}m`;
    };

    const getFilterChips = () => {
        const chips = [];

        // Match score range
        if (filters.min_match_score !== undefined && filters.max_match_score !== undefined) {
            chips.push({
                key: 'match_range',
                label: `Match ${filters.min_match_score}% to ${filters.max_match_score}%`,
            });
        } else if (filters.min_match_score !== undefined && filters.min_match_score > 0) {
            chips.push({ key: 'min_score', label: `Match ≥ ${filters.min_match_score}%` });
        } else if (filters.max_match_score !== undefined && filters.max_match_score < 100) {
            chips.push({ key: 'max_score', label: `Match ≤ ${filters.max_match_score}%` });
        }

        // Experience range (backend sends years, we display as months)
        if (filters.min_experience !== undefined && filters.max_experience !== undefined) {
            chips.push({
                key: 'exp_range',
                label: `Experience ${formatExperience(filters.min_experience)} to ${formatExperience(filters.max_experience)}`,
            });
        } else if (filters.min_experience !== undefined && filters.min_experience > 0) {
            chips.push({
                key: 'min_exp',
                label: `Experience ≥ ${formatExperience(filters.min_experience)}`,
            });
        } else if (filters.max_experience !== undefined && filters.max_experience < 2) {
            chips.push({
                key: 'max_exp',
                label: `Experience ≤ ${formatExperience(filters.max_experience)}`,
            });
        }

        if (filters.exclude_flagged) {
            chips.push({ key: 'flagged', label: 'Possible duplicates hidden' });
        }

        return chips;
    };

    const chips = getFilterChips();

    if (chips.length === 0) return null;

    return (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mb: 2 }}>
            {chips.map((chip) => (
                <Chip key={chip.key} label={chip.label} size="small" />
            ))}
            {totalBeforeFilter !== undefined && totalBeforeFilter !== totalCandidates && (
                <Typography variant="body2" color="text.secondary">
                    Showing {totalCandidates} of {totalBeforeFilter} candidates
                </Typography>
            )}
        </Box>
    );
};

export default ActiveFilters;
