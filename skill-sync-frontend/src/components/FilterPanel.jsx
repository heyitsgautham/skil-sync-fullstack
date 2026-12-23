import { useEffect, useState } from 'react';
import {
    Autocomplete,
    Box,
    Button,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Slider,
    TextField,
    Typography,
} from '@mui/material';
import FilterBar from './ui/FilterBar';

const clampScore = (value, fallback) => Math.max(0, Math.min(100, Number(value ?? fallback)));

/** Filters for recommended internships. Edits wait in a draft until Apply is pressed. */
const FilterPanel = ({ filters, onFilterChange, onClear, availableSkills = [], actions }) => {
    const [draft, setDraft] = useState(filters);
    useEffect(() => setDraft(filters), [filters]);

    const set = (field) => (event) => setDraft({ ...draft, [field]: event.target.value });
    const changed = JSON.stringify(draft) !== JSON.stringify(filters);
    const score = [clampScore(draft.minScore, 0), clampScore(draft.maxScore, 100)];
    const activeCount = [
        filters.minScore > 0 || (filters.maxScore ?? 100) < 100,
        filters.skills?.length > 0,
        filters.location,
        filters.daysPosted,
    ].filter(Boolean).length;

    return (
        <FilterBar activeCount={activeCount} onClear={onClear} actions={actions}>
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
                    gap: { xs: 2.5, md: 3 },
                    alignItems: 'center',
                }}
            >
                <Box>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        Match, {score[0]}% to {score[1]}%
                    </Typography>
                    <Box sx={{ px: 1 }}>
                        <Slider
                            value={score}
                            onChange={(event, [min, max]) => setDraft({ ...draft, minScore: min, maxScore: max })}
                            getAriaLabel={(index) => (index === 0 ? 'Lowest match' : 'Highest match')}
                            valueLabelDisplay="auto"
                            valueLabelFormat={(value) => `${value}%`}
                        />
                    </Box>
                </Box>
                {availableSkills.length > 0 && (
                    <Autocomplete
                        multiple
                        freeSolo
                        size="small"
                        options={availableSkills}
                        value={draft.skills || []}
                        onChange={(event, skills) => setDraft({ ...draft, skills })}
                        renderInput={(params) => <TextField {...params} label="Skills" />}
                    />
                )}
                <TextField size="small" label="Location" value={draft.location || ''} onChange={set('location')} />
                <FormControl size="small">
                    <InputLabel id="filter-days-posted-label">Posted within</InputLabel>
                    <Select
                        labelId="filter-days-posted-label"
                        label="Posted within"
                        value={draft.daysPosted || ''}
                        onChange={set('daysPosted')}
                    >
                        <MenuItem value="">Any time</MenuItem>
                        {[7, 14, 30, 60].map((days) => (
                            <MenuItem key={days} value={days}>
                                Last {days} days
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
            </Box>
            <Button variant="contained" onClick={() => onFilterChange(draft)} disabled={!changed} sx={{ mt: 2.5 }}>
                Apply filters
            </Button>
        </FilterBar>
    );
};

export default FilterPanel;
