import { Box, Typography } from '@mui/material';

/** The page's own heading, one supporting line and its main actions. */
const PageHeader = ({ title, children, actions }) => (
    <Box
        component="header"
        sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 2,
            mb: 3,
        }}
    >
        <Box sx={{ minWidth: 0 }}>
            <Typography variant="h1">{title}</Typography>
            {children && (
                <Typography component="div" color="text.secondary" sx={{ mt: 0.5, maxWidth: '68ch' }}>
                    {children}
                </Typography>
            )}
        </Box>
        {actions && <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>{actions}</Box>}
    </Box>
);

export default PageHeader;
