import { Box, Button, Typography } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { color } from '../../theme';

/** Fill the form from a job description document. */
const DocumentUploadSection = ({ fileInputRef, handleFileSelect, uploading, uploadedFileName }) => (
    <Box
        sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
            p: 2.5,
            borderRadius: 1.5,
            background: color.panel,
        }}
    >
        <Box>
            <Typography variant="h3">Already have a job description?</Typography>
            <Typography variant="body2" color="text.secondary" role="status">
                {uploading && 'Reading the document'}
                {!uploading && uploadedFileName && `Filled from ${uploadedFileName}`}
                {!uploading && !uploadedFileName && 'Fill this form from a PDF, DOCX, DOC or TXT file.'}
            </Typography>
        </Box>
        <Button
            component="label"
            variant="outlined"
            disabled={uploading}
            sx={{ background: '#fff', '&:focus-within': { outline: `2px solid ${color.accent}`, outlineOffset: 2 } }}
        >
            Choose file
            <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.doc,.txt"
                onChange={handleFileSelect}
                disabled={uploading}
                style={visuallyHidden}
            />
        </Button>
    </Box>
);

export default DocumentUploadSection;
