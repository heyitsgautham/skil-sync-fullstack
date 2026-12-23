import { Box, Typography } from '@mui/material';
import { color } from '../../theme';

/** What to say when there is nothing to list: what belongs here and the next step. */
const EmptyState = ({ title, children, action }) => (
    <Box sx={{ background: color.panel, borderRadius: 1.5, px: { xs: 2.5, sm: 4 }, py: { xs: 4, sm: 5 } }}>
        <Typography variant="h2">{title}</Typography>
        {children && (
            <Typography color="text.secondary" sx={{ mt: 0.75, maxWidth: '60ch' }}>
                {children}
            </Typography>
        )}
        {action && <Box sx={{ mt: 2.5, display: 'flex', flexWrap: 'wrap', gap: 1 }}>{action}</Box>}
    </Box>
);

export default EmptyState;
