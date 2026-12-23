import { useCallback, useEffect, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Link as TextLink,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
} from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { Link } from 'react-router-dom';
import EmptyState from '../../components/ui/EmptyState';
import PageHeader from '../../components/ui/PageHeader';
import RowsSkeleton from '../../components/ui/RowsSkeleton';
import apiClient from '../../services/api';
import { color } from '../../theme';

const candidatesPath = (job) => `/intelligent-ranking?internship=${job.internship_id}`;

const summary = (jobs) => {
    const strong = jobs.reduce((sum, job) => sum + job.great_matches, 0);
    const without = jobs.filter((job) => job.great_matches === 0).length;
    if (strong === 0) return 'No strong matches yet. Look at the good ones, or ask for fewer skills.';
    const people = `${strong} strong ${strong === 1 ? 'match' : 'matches'} to look at.`;
    if (without === 0) return people;
    return `${people} ${without} ${without === 1 ? 'internship has' : 'internships have'} none yet.`;
};

/** A company's first screen: each internship with how many people fit it, leading to those people. */
const CompanyOverview = () => {
    const [jobs, setJobs] = useState(null);
    const [error, setError] = useState('');

    const load = useCallback(async () => {
        setError('');
        try {
            const response = await apiClient.get('/profile/job-email-stats');
            setJobs(response.data.jobs || []);
        } catch (err) {
            console.error('Error loading internships:', err);
            setError(err.response?.data?.detail || 'Could not load your internships');
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    return (
        <>
            <PageHeader
                title="Overview"
                actions={
                    <Button variant="contained" component={Link} to="/internships/create">
                        Post an internship
                    </Button>
                }
            >
                {jobs?.length > 0 && summary(jobs)}
            </PageHeader>
            {error && (
                <Alert
                    severity="error"
                    action={
                        <Button color="inherit" size="small" onClick={load}>
                            Try again
                        </Button>
                    }
                >
                    {error}
                </Alert>
            )}
            {!jobs && !error && <RowsSkeleton rows={3} />}
            {jobs?.length === 0 && (
                <EmptyState title="No internships yet">
                    Post one with the skills you need, and students are ranked against them straight away.
                </EmptyState>
            )}
            {jobs?.length > 0 && (
                <TableContainer>
                    <Table sx={{ '& td, & th': { px: { xs: 1, sm: 1.5 } } }}>
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ pl: '0 !important' }}>Internship</TableCell>
                                <TableCell align="right">Strong, 80%+</TableCell>
                                <TableCell align="right">Good, 60 to 79%</TableCell>
                                <TableCell align="right" sx={{ display: { xs: 'none', sm: 'table-cell' } }}>
                                    Under 60%
                                </TableCell>
                                <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                                    <span style={visuallyHidden}>Actions</span>
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {jobs.map((job) => (
                                <TableRow key={job.internship_id}>
                                    <TableCell sx={{ pl: '0 !important', py: 1.75 }}>
                                        <TextLink
                                            component={Link}
                                            to={candidatesPath(job)}
                                            underline="always"
                                            sx={{
                                                textDecorationColor: color.lineStrong,
                                                fontSize: '0.9375rem',
                                                fontWeight: 600,
                                                color: color.ink,
                                            }}
                                        >
                                            {job.internship_title}
                                        </TextLink>
                                    </TableCell>
                                    <TableCell
                                        align="right"
                                        sx={{
                                            fontSize: '1.125rem !important',
                                            fontWeight: 700,
                                            color: job.great_matches > 0 ? color.accent : color.muted,
                                        }}
                                    >
                                        {job.great_matches}
                                    </TableCell>
                                    <TableCell align="right" sx={{ fontSize: '1.125rem !important', fontWeight: 600 }}>
                                        {job.good_matches}
                                    </TableCell>
                                    <TableCell
                                        align="right"
                                        sx={{ color: color.muted, display: { xs: 'none', sm: 'table-cell' } }}
                                    >
                                        {job.bad_matches}
                                    </TableCell>
                                    <TableCell align="right" sx={{ display: { xs: 'none', md: 'table-cell' } }}>
                                        <Box sx={{ display: 'inline-flex' }}>
                                            <Button variant="outlined" component={Link} to={candidatesPath(job)}>
                                                Compare candidates
                                            </Button>
                                        </Box>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}
        </>
    );
};

export default CompanyOverview;
