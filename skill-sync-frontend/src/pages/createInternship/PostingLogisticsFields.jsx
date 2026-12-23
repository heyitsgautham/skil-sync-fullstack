import { Box, TextField } from '@mui/material';

const FIELDS = [
    { name: 'location', label: 'Location', placeholder: 'Remote' },
    { name: 'duration', label: 'Duration', placeholder: '6 months' },
    { name: 'stipend', label: 'Stipend', placeholder: '₹40,000/month' },
];

/** The location, duration and stipend fields of the posting form. */
const PostingLogisticsFields = ({ formData, handleChange, loading }) => (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' }, columnGap: 1.5 }}>
        {FIELDS.map((field) => (
            <TextField
                key={field.name}
                margin="dense"
                fullWidth
                id={field.name}
                value={formData[field.name]}
                onChange={handleChange}
                disabled={loading}
                {...field}
            />
        ))}
    </Box>
);

export default PostingLogisticsFields;
