import { Box, Skeleton } from '@mui/material';

/** Placeholder rows while a list loads. */
const RowsSkeleton = ({ rows = 5, height = 56 }) => (
    <Box role="status" aria-label="Loading">
        {Array.from({ length: rows }, (_, i) => (
            <Skeleton key={i} variant="rounded" height={height} sx={{ mb: 1 }} />
        ))}
    </Box>
);

export default RowsSkeleton;
