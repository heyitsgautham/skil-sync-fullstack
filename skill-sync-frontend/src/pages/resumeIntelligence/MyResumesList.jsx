import DeleteIcon from '@mui/icons-material/DeleteOutline';
import { Box, ButtonBase, IconButton, Typography } from '@mui/material';
import { color } from '../../theme';

const addedOn = (value) =>
    new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

/** The student's resumes. Choosing one puts it in use and shows what was read from it. */
const MyResumesList = ({ myResumes, selectedResumeId, loadResumeData, handleDeleteResume }) => {
    if (myResumes.length === 0) return null;
    return (
        <Box component="section">
            <Typography variant="h2" sx={{ mb: 1 }}>
                Your resumes
            </Typography>
            <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 0.5 }}>
                {myResumes.map((resume) => {
                    const skills = resume.extracted_skills?.length || 0;
                    const inUse = resume.is_active === 1;
                    return (
                        <Box
                            component="li"
                            key={resume.id}
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                borderRadius: 1,
                                background: selectedResumeId === resume.id ? color.panelActive : 'transparent',
                                '&:hover': { background: color.panel },
                            }}
                        >
                            <ButtonBase
                                onClick={() => loadResumeData(resume.id)}
                                sx={{
                                    flex: 1,
                                    minWidth: 0,
                                    display: 'block',
                                    textAlign: 'left',
                                    p: 1.25,
                                    borderRadius: 1,
                                }}
                            >
                                <Typography variant="body2" noWrap title={resume.file_name} sx={{ fontWeight: 600 }}>
                                    {resume.file_name}
                                </Typography>
                                <Typography sx={{ fontSize: '0.8125rem', color: color.muted }}>
                                    {inUse && (
                                        <Box component="span" sx={{ color: color.accent, fontWeight: 600 }}>
                                            In use.{' '}
                                        </Box>
                                    )}
                                    Added {addedOn(resume.created_at)}
                                    {skills > 0 && `, ${skills} skills`}
                                </Typography>
                            </ButtonBase>
                            <IconButton
                                size="small"
                                aria-label={`Delete ${resume.file_name}`}
                                onClick={(e) => handleDeleteResume(resume.id, resume.file_name, e)}
                                sx={{ mr: 0.5 }}
                            >
                                <DeleteIcon fontSize="small" />
                            </IconButton>
                        </Box>
                    );
                })}
            </Box>
        </Box>
    );
};

export default MyResumesList;
