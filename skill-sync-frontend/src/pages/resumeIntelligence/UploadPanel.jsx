import { Box, Button, Chip, Typography } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { color } from '../../theme';

/** Choose or drop a resume, then have it read. */
const UploadPanel = ({
    file,
    setFile,
    setParsedData,
    loading,
    setProcessingDetails,
    dragActive,
    handleFileUpload,
    handleDrag,
    handleDrop,
    handleParseResume,
}) => (
    <Box
        component="section"
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        sx={{
            p: 2.5,
            borderRadius: 1.5,
            border: `1px dashed ${dragActive ? color.accent : color.lineStrong}`,
            background: dragActive ? color.has : color.panel,
        }}
    >
        <Typography variant="h2">{dragActive ? 'Drop it here' : 'Add a resume'}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Drop a file here or choose one. PDF, DOC, DOCX or TXT, up to 10 MB.
        </Typography>
        {file && (
            <Chip
                label={`${file.name}, ${Math.max(1, Math.round(file.size / 1024))} KB`}
                onDelete={() => {
                    setFile(null);
                    setParsedData(null);
                    setProcessingDetails(null);
                }}
                sx={{ mt: 2, maxWidth: '100%', background: '#fff' }}
            />
        )}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2 }}>
            <Button
                component="label"
                variant={file ? 'outlined' : 'contained'}
                disabled={loading}
                sx={{ '&:focus-within': { outline: `2px solid ${color.accent}`, outlineOffset: 2 } }}
            >
                {file ? 'Choose another' : 'Choose file'}
                <input
                    accept=".pdf,.doc,.docx,.txt"
                    id="resume-upload"
                    type="file"
                    style={visuallyHidden}
                    onChange={handleFileUpload}
                />
            </Button>
            {file && (
                <Button variant="contained" onClick={handleParseResume} disabled={loading}>
                    {loading ? 'Reading' : 'Read resume'}
                </Button>
            )}
        </Box>
    </Box>
);

export default UploadPanel;
