import { FormControl, InputLabel, MenuItem, Select } from '@mui/material';

const OPTIONS = [
    { value: 'score-desc', label: 'Best match first' },
    { value: 'score-asc', label: 'Lowest match first' },
    { value: 'date-desc', label: 'Newest first' },
    { value: 'date-asc', label: 'Oldest first' },
    { value: 'title-asc', label: 'Title, A to Z' },
    { value: 'title-desc', label: 'Title, Z to A' },
];

/** One menu that picks both what to sort by and which way. */
const SortControls = ({ sortBy = 'score', sortOrder = 'desc', onSortChange }) => (
    <FormControl size="small">
        <InputLabel id="sort-label">Sort</InputLabel>
        <Select
            labelId="sort-label"
            label="Sort"
            value={`${sortBy}-${sortOrder}`}
            onChange={(event) => {
                const [nextBy, nextOrder] = event.target.value.split('-');
                onSortChange({ sortBy: nextBy, sortOrder: nextOrder });
            }}
        >
            {OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                    {option.label}
                </MenuItem>
            ))}
        </Select>
    </FormControl>
);

export default SortControls;
