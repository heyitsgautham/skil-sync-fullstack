import { Box, FormControl, InputLabel, MenuItem, Pagination, Select, Typography } from '@mui/material';

/** Where you are in a list, how many rows to show, and the page buttons once there is more than one page. */
const PaginationControls = ({
    page = 1,
    totalPages = 1,
    pageSize = 10,
    total = 0,
    onPageChange,
    onPageSizeChange,
    pageSizeOptions = [10, 25, 50],
}) => {
    if (total <= Math.min(...pageSizeOptions)) return null;
    return (
        <Box
            component="nav"
            aria-label="Pages"
            sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, mt: 2.5 }}
        >
            <Typography variant="body2" color="text.secondary">
                {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, total)} of {total}
            </Typography>
            <FormControl size="small">
                <InputLabel id="page-size-label">Per page</InputLabel>
                <Select
                    labelId="page-size-label"
                    label="Per page"
                    value={pageSize}
                    onChange={(event) => onPageSizeChange(event.target.value)}
                    sx={{ minWidth: 92 }}
                >
                    {pageSizeOptions.map((option) => (
                        <MenuItem key={option} value={option}>
                            {option}
                        </MenuItem>
                    ))}
                </Select>
            </FormControl>
            {totalPages > 1 && (
                <Pagination
                    count={totalPages}
                    page={page}
                    onChange={(event, value) => onPageChange(value)}
                    color="primary"
                    shape="rounded"
                    sx={{ ml: { sm: 'auto' } }}
                />
            )}
        </Box>
    );
};

export default PaginationControls;
