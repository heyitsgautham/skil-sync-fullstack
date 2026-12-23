import { Box, Typography } from '@mui/material';
import FileButton from '../../components/ui/FileButton';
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
            <Typography variant="h3" component="h2">
                Already have a job description?
            </Typography>
            <Typography variant="body2" color="text.secondary" role="status">
                {uploading && 'Reading the document'}
                {!uploading && uploadedFileName && `Filled from ${uploadedFileName}`}
                {!uploading && !uploadedFileName && 'Fill this form from a PDF, DOCX, DOC or TXT file.'}
            </Typography>
        </Box>
        <FileButton ref={fileInputRef} accept=".pdf,.docx,.doc,.txt" onChange={handleFileSelect} disabled={uploading}>
            Choose file
        </FileButton>
    </Box>
);

export default DocumentUploadSection;
