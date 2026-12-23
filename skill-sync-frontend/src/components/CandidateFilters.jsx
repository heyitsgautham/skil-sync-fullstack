import { useState } from 'react';
import { Box, Button, FormControlLabel, Slider, Switch, Typography } from '@mui/material';
import FilterBar from './ui/FilterBar';

/**
 * Turn the panel's slider state into ranking API query parameters.
 * A bound at its default (0 or 100 for the score, 0 or 24 months for experience) is left out,
 * experience goes from months to the years the API expects, and exclude_flagged is always sent.
 */
export const toApiFilters = ({ matchScoreRange, experienceRange, excludeFlagged }) => {
    const apiFilters = {};
    if (matchScoreRange[0] > 0) apiFilters.min_match_score = matchScoreRange[0];
    if (matchScoreRange[1] < 100) apiFilters.max_match_score = matchScoreRange[1];
    if (experienceRange[0] > 0) apiFilters.min_experience = experienceRange[0] / 12;
    if (experienceRange[1] < 24) apiFilters.max_experience = experienceRange[1] / 12;
    apiFilters.exclude_flagged = excludeFlagged;
    return apiFilters;
};

const CandidateFilters = ({ onApplyFilters, onReset, scoringInfo, actions }) => {
    const [filters, setFilters] = useState({
        matchScoreRange: [0, 100],
        experienceRange: [0, 24], // Changed to months (0-24 months = 0-2 years)
        excludeFlagged: false,
    });

    const handleMatchScoreChange = (event, newValue) => {
        // Prevent thumbs from crossing
        if (newValue[0] >= newValue[1]) {
            return; // Don't update if min >= max
        }
        setFilters({ ...filters, matchScoreRange: newValue });
    };

    const handleExperienceChange = (event, newValue) => {
        // Prevent thumbs from crossing
        if (newValue[0] >= newValue[1]) {
            return; // Don't update if min >= max
        }
        setFilters({ ...filters, experienceRange: newValue });
    };

    const handleExcludeFlaggedChange = (event) => {
        const next = { ...filters, excludeFlagged: event.target.checked };
        setFilters(next);
        // Apply the filter immediately when toggled
        onApplyFilters(toApiFilters(next));
    };

    const handleApplyFilters = () => {
        onApplyFilters(toApiFilters(filters));
    };

    const handleResetFilters = () => {
        setFilters({
            matchScoreRange: [0, 100],
            experienceRange: [0, 24],
            excludeFlagged: false,
        });
        if (onReset) {
            onReset();
        }
    };

    const activeFiltersCount = [
        filters.matchScoreRange[0] > 0 || filters.matchScoreRange[1] < 100,
        filters.experienceRange[0] > 0 || filters.experienceRange[1] < 24,
        filters.excludeFlagged,
    ].filter(Boolean).length;

    return (
        <FilterBar activeCount={activeFiltersCount} onClear={handleResetFilters} actions={actions}>
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', md: '1fr 1fr auto' },
                    gap: { xs: 2.5, md: 5 },
                    alignItems: 'start',
                }}
            >
                <Box>
                    <Typography variant="body2" id="match-range-label" sx={{ fontWeight: 600 }}>
                        Match, {filters.matchScoreRange[0]}% to {filters.matchScoreRange[1]}%
                    </Typography>
                    <Box sx={{ px: 1 }}>
                        <Slider
                            value={filters.matchScoreRange}
                            onChange={handleMatchScoreChange}
                            getAriaLabel={(index) => (index === 0 ? 'Lowest match' : 'Highest match')}
                            valueLabelDisplay="auto"
                            valueLabelFormat={(value) => `${value}%`}
                            min={0}
                            max={100}
                            step={5}
                            marks={[
                                { value: 0, label: '0%' },
                                { value: 50, label: '50%' },
                                { value: 100, label: '100%' },
                            ]}
                            disableSwap
                        />
                    </Box>
                </Box>
                <Box>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        Experience, {filters.experienceRange[0]} to {filters.experienceRange[1]} months
                    </Typography>
                    <Box sx={{ px: 1 }}>
                        <Slider
                            value={filters.experienceRange}
                            onChange={handleExperienceChange}
                            getAriaLabel={(index) => (index === 0 ? 'Least experience' : 'Most experience')}
                            valueLabelDisplay="auto"
                            valueLabelFormat={(value) => `${value} mo`}
                            min={0}
                            max={24}
                            step={1}
                            marks={[
                                { value: 0, label: '0' },
                                { value: 12, label: '1 yr' },
                                { value: 24, label: '2 yr' },
                            ]}
                            disableSwap
                        />
                    </Box>
                </Box>
                <Box sx={{ display: 'grid', gap: 1.5, justifyItems: 'start' }}>
                    <FormControlLabel
                        control={<Switch checked={filters.excludeFlagged} onChange={handleExcludeFlaggedChange} />}
                        label="Hide possible duplicates"
                    />
                    <Button variant="contained" onClick={handleApplyFilters}>
                        Apply filters
                    </Button>
                </Box>
            </Box>
            {scoringInfo && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2.5 }}>
                    Scoring: {scoringInfo.methodology}.{' '}
                    {Object.entries(scoringInfo.components || {})
                        .map(([key, value]) => `${key.replace(/_/g, ' ')} ${value}`)
                        .join(', ')}
                </Typography>
            )}
        </FilterBar>
    );
};

export default CandidateFilters;
