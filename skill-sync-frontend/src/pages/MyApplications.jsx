// A student's applications, newest first, with where each one stands.
import { useCallback, useEffect, useState } from 'react';
import { Alert, Box, Button, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import EmptyState from '../components/ui/EmptyState';
import PageHeader from '../components/ui/PageHeader';
import RowsSkeleton from '../components/ui/RowsSkeleton';
import apiClient from '../services/api';
import { applicationStatus } from '../services/applicationStatus';
import { color } from '../theme';

/** The API sends Python's str(datetime), such as "2026-10-26 16:58:01.123456+00:00". */
export function formatAppliedDate(value) {
    if (!value) return '';
    const iso = value.replace(' ', 'T').replace(/(\.\d{3})\d+/, '$1');
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

const ApplicationRow = ({ application }) => {
    const status = applicationStatus(application.status);
    const applied = formatAppliedDate(application.created_at);
    const facts = [
        application.internship_location,
        applied && `applied ${applied}`,
        application.used_tailored_resume === 1 && 'tailored resume',
        application.internship_is_active === false && 'posting closed',
    ].filter(Boolean);
    return (
        <Box
            component="li"
            data-testid="application-row"
            sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr auto', sm: 'minmax(0, 1fr) 170px 120px' },
                columnGap: 3,
                rowGap: 0.5,
                alignItems: 'baseline',
                py: 2,
                borderBottom: `1px solid ${color.line}`,
            }}
        >
            <Box sx={{ gridColumn: { xs: '1 / -1', sm: 'auto' }, minWidth: 0 }}>
                <Typography variant="h3" component="h2">
                    {application.internship_title || `Internship #${application.internship_id}`}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    <Box component="span" sx={{ color: color.ink, fontWeight: 600 }}>
                        {application.company_name || 'Unknown company'}
                    </Box>
                    {facts.length > 0 && `. ${facts.join(', ').replace(/^./, (letter) => letter.toUpperCase())}`}
                </Typography>
            </Box>
            <Typography variant="body2">
                {application.match_score != null && `${application.match_score}% when you applied`}
            </Typography>
            <Typography variant="body2" sx={{ color: status.tone, fontWeight: 600, textAlign: 'right' }}>
                {status.label}
            </Typography>
        </Box>
    );
};

const MyApplications = () => {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchApplications = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const response = await apiClient.get('/internship/applications/my-applications');
            setApplications(response.data);
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to load your applications');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchApplications();
    }, [fetchApplications]);

    return (
        <Layout>
            <PageHeader title="Applications" />
            {loading && <RowsSkeleton rows={4} height={64} />}
            {!loading && error && (
                <Alert
                    severity="error"
                    action={
                        <Button color="inherit" size="small" onClick={fetchApplications}>
                            Try again
                        </Button>
                    }
                >
                    {error}
                </Alert>
            )}
            {!loading && !error && applications.length === 0 && (
                <EmptyState
                    title="No applications yet"
                    action={
                        <Button variant="contained" component={Link} to="/internships">
                            Browse internships
                        </Button>
                    }
                >
                    Internships you apply to show up here, with where each one stands.
                </EmptyState>
            )}
            {!loading && !error && applications.length > 0 && (
                <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, borderTop: `1px solid ${color.line}` }}>
                    {applications.map((application) => (
                        <ApplicationRow key={application.id} application={application} />
                    ))}
                </Box>
            )}
        </Layout>
    );
};

export default MyApplications;
