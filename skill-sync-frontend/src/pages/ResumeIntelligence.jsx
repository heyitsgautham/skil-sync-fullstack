import { Alert, Box, Typography } from '@mui/material';
import Layout from '../components/Layout';
import PageHeader from '../components/ui/PageHeader';
import RowsSkeleton from '../components/ui/RowsSkeleton';
import MyResumesList from './resumeIntelligence/MyResumesList';
import ParsedResumeView from './resumeIntelligence/ParsedResumeView';
import UploadPanel from './resumeIntelligence/UploadPanel';
import useResumeIntelligence from './resumeIntelligence/useResumeIntelligence';

const ResumeIntelligence = () => {
    const resume = useResumeIntelligence();
    const { file, parsedData, processingDetails, loading, reading, loadingResumes, myResumes } = resume;

    return (
        <Layout>
            <PageHeader title="Resume">
                Your skills are read from here, and every match is worked out from the resume in use.
            </PageHeader>
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', lg: '340px minmax(0, 1fr)' },
                    columnGap: 7,
                    rowGap: 5,
                    alignItems: 'start',
                }}
            >
                <Box sx={{ display: 'grid', gap: 4 }}>
                    <UploadPanel {...resume} />
                    {loadingResumes && myResumes.length === 0 ? (
                        <RowsSkeleton rows={2} />
                    ) : (
                        <MyResumesList {...resume} />
                    )}
                </Box>
                <Box sx={{ minWidth: 0 }}>
                    {reading && (
                        <Box role="status" sx={{ mb: 3 }}>
                            <Typography variant="h2">Reading your resume</Typography>
                            <Typography color="text.secondary">
                                Finding your skills, experience, education and projects. This can take a minute.
                            </Typography>
                        </Box>
                    )}
                    {loading && <RowsSkeleton rows={5} height={72} />}
                    {!loading && processingDetails && (
                        <Alert severity="success" sx={{ mb: 3 }}>
                            Found {processingDetails.skills_extracted} skills, {processingDetails.education_found}{' '}
                            education entries, {processingDetails.projects_found} projects and{' '}
                            {processingDetails.certifications_found} certifications. Experience:{' '}
                            {processingDetails.experience_calculated}.
                        </Alert>
                    )}
                    {!loading && <ParsedResumeView {...resume} />}
                    {!loading && !loadingResumes && !parsedData && !file && (
                        <Typography color="text.secondary">
                            {myResumes.length > 0
                                ? 'Choose a resume to use it and see what was read from it.'
                                : 'What we read from your resume shows up here.'}
                        </Typography>
                    )}
                </Box>
            </Box>
        </Layout>
    );
};

export default ResumeIntelligence;
