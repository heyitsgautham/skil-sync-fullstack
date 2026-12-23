import { useId, useState } from 'react';
import TuneIcon from '@mui/icons-material/Tune';
import { Box, Button, Collapse } from '@mui/material';
import { color } from '../../theme';

/** The row above a list: a button that opens its filters, a way to clear them, and the list's own actions. */
const FilterBar = ({ activeCount, onClear, actions, children }) => {
    const [open, setOpen] = useState(false);
    const panelId = useId();
    return (
        <Box sx={{ mb: 2 }}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
                <Button
                    variant="outlined"
                    startIcon={<TuneIcon />}
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpen(!open)}
                    sx={open || activeCount > 0 ? { background: color.panel } : undefined}
                >
                    {activeCount > 0 ? `Filters, ${activeCount} on` : 'Filters'}
                </Button>
                {activeCount > 0 && <Button onClick={onClear}>Clear filters</Button>}
                {actions && <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, ml: { sm: 'auto' } }}>{actions}</Box>}
            </Box>
            <Collapse in={open} id={panelId} unmountOnExit>
                <Box sx={{ mt: 1.5, p: { xs: 2, sm: 3 }, background: color.panel, borderRadius: 1.5 }}>{children}</Box>
            </Collapse>
        </Box>
    );
};

export default FilterBar;
