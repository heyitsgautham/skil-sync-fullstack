import { useEffect, useState } from 'react';
import { Box, Button, Link as TextLink, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import InternshipRow, { InternshipRows, MatchScore } from '../../components/InternshipRow';
import EmptyState from '../../components/ui/EmptyState';
import PageHeader from '../../components/ui/PageHeader';
import RowsSkeleton from '../../components/ui/RowsSkeleton';
import apiClient from '../../services/api';
import { applicationStatus } from '../../services/applicationStatus';
import { color } from '../../theme';

const SectionHeading = ({ title, to, link }) => (
    <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2, mb: 1.5 }}>
        <Typography variant="h2">{title}</Typography>
        {link && (
            <TextLink component={Link} to={to} variant="body2" sx={{ fontWeight: 600 }}>
                {link}
            </TextLink>
        )}
    </Box>
);

const LoadError = ({ what }) => (
    <Typography color="text.secondary">Could not load {what}. Refresh the page to try again.</Typography>
);

const ResumePanel = ({ resume }) => {
    if (!resume) {
        return (
            <EmptyState
                title="Add your resume"
                action={
                    <Button variant="contained" component={Link} to="/resume-intelligence">
                        Upload resume
                    </Button>
                }
            >
                Your skills come from it, and they decide which internships match you.
            </EmptyState>
        );
    }
    const skills = resume.extracted_skills?.length || 0;
    return (
        <Box sx={{ background: color.panel, borderRadius: 1.5, p: 2.5 }}>
            <Typography sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{resume.file_name}</Typography>
            <Typography variant="body2" color="text.secondary">
                {skills > 0
                    ? `${skills} ${skills === 1 ? 'skill' : 'skills'} found. Used for every match.`
                    : 'No skills found yet. Open it to read it again.'}
            </Typography>
            <Button variant="outlined" component={Link} to="/resume-intelligence" sx={{ mt: 2 }}>
                Manage resumes
            </Button>
        </Box>
    );
};

const Applications = ({ applications }) =>
    applications.length === 0 ? (
        <Typography color="text.secondary">Internships you apply to show up here.</Typography>
    ) : (
        <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, borderTop: `1px solid ${color.line}` }}>
            {applications.slice(0, 4).map((application) => {
                const status = applicationStatus(application.status);
                return (
                    <Box
                        component="li"
                        key={application.id}
                        sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            gap: 2,
                            py: 1.25,
                            borderBottom: `1px solid ${color.line}`,
                        }}
                    >
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {application.internship_title || `Internship ${application.internship_id}`}
                        </Typography>
                        <Typography variant="body2" sx={{ color: status.tone, whiteSpace: 'nowrap' }}>
                            {status.label}
                        </Typography>
                    </Box>
                );
            })}
        </Box>
    );

/** A student's first screen: the internships that fit best, their resume, and where applications stand. */
const StudentOverview = () => {
    // Each part loads on its own, so one slow or failing call never hides the others.
    // Undefined means loading and null means it failed.
    const [resumes, setResumes] = useState();
    const [applications, setApplications] = useState();
    const [matches, setMatches] = useState();

    useEffect(() => {
        const load = async (path, set, config) => {
            try {
                set((await apiClient.get(path, config)).data || []);
            } catch (err) {
                console.error(`Error loading ${path}:`, err);
                set(null);
            }
        };
        load('/resume/my-resumes', setResumes);
        load('/internship/applications/my-applications', setApplications);
        load('/internship/match', setMatches, { params: { top_k: 50 } });
    }, []);

    const active = resumes?.find((resume) => resume.is_active === 1) || resumes?.[0];
    const best = [...(matches || [])]
        .filter((internship) => !internship.has_applied)
        .sort((a, b) => b.match_score - a.match_score)
        .slice(0, 3);

    return (
        <>
            <PageHeader title="Overview" />
            <Box
                sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 340px' },
                    columnGap: 7,
                    rowGap: 5,
                    alignItems: 'start',
                }}
            >
                <Box component="section" sx={{ order: { xs: 2, lg: 1 } }}>
                    <SectionHeading title="Best matches you haven't applied to" to="/recommendations" link="See all" />
                    {(matches === undefined || resumes === undefined) && <RowsSkeleton rows={3} height={120} />}
                    {matches === null && resumes !== undefined && <LoadError what="your matches" />}
                    {matches && resumes !== undefined && best.length === 0 && (
                        <Typography color="text.secondary">
                            {resumes?.length === 0 ? 'Matches appear once you add a resume.' : 'Nothing new right now.'}
                        </Typography>
                    )}
                    {matches && resumes !== undefined && best.length > 0 && (
                        <InternshipRows>
                            {best.map((internship) => (
                                <InternshipRow
                                    key={internship.id}
                                    internship={internship}
                                    ownSkills={active?.extracted_skills}
                                    aside={<MatchScore score={internship.match_score} />}
                                />
                            ))}
                        </InternshipRows>
                    )}
                </Box>
                <Box sx={{ display: 'grid', gap: 5, order: { xs: 1, lg: 2 } }}>
                    <Box component="section">
                        <SectionHeading title="Your resume" />
                        {resumes === undefined && <RowsSkeleton rows={1} height={120} />}
                        {resumes === null && <LoadError what="your resume" />}
                        {resumes && <ResumePanel resume={active} />}
                    </Box>
                    <Box component="section">
                        <SectionHeading
                            title="Your applications"
                            to="/applications"
                            link={applications?.length > 0 && 'See all'}
                        />
                        {applications === undefined && <RowsSkeleton rows={2} height={40} />}
                        {applications === null && <LoadError what="your applications" />}
                        {applications && <Applications applications={applications} />}
                    </Box>
                </Box>
            </Box>
        </>
    );
};

export default StudentOverview;
