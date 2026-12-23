import { useEffect, useState } from 'react';
import { Alert, Box, Button, Typography } from '@mui/material';
import Layout from '../components/Layout';
import PageHeader from '../components/ui/PageHeader';
import RowsSkeleton from '../components/ui/RowsSkeleton';
import api from '../services/api';
import { color } from '../theme';

/** One count as part of a larger one, such as open internships out of all internships. */
const Share = ({ name, part, whole, note }) => (
    <Box component="li" sx={{ py: 2, borderBottom: `1px solid ${color.line}` }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, mb: 1 }}>
            <Typography sx={{ fontWeight: 600 }}>{name}</Typography>
            <Typography>
                <Box component="span" sx={{ fontWeight: 700 }}>
                    {part.toLocaleString()}
                </Box>{' '}
                <Box component="span" sx={{ color: color.muted }}>
                    {note}
                </Box>
            </Typography>
        </Box>
        <Box
            role="meter"
            aria-label={name}
            aria-valuenow={part}
            aria-valuemin={0}
            aria-valuemax={whole}
            sx={{ height: 8, borderRadius: 4, background: color.line, overflow: 'hidden' }}
        >
            <Box
                sx={{
                    height: 1,
                    width: `${whole ? Math.min(100, (part / whole) * 100) : 0}%`,
                    background: color.accent,
                }}
            />
        </Box>
    </Box>
);

const Analytics = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalStudents: 0,
        totalCompanies: 0,
        totalAdmins: 0,
        totalInternships: 0,
        totalResumes: 0,
        activeInternships: 0,
        averageMatchScore: null,
    });

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const fetchAnalytics = async () => {
        try {
            setLoading(true);
            setError('');

            // Fetch real analytics data from the backend
            const response = await api.get('/auth/analytics');

            setStats({
                totalUsers: response.data.total_users,
                totalStudents: response.data.total_students,
                totalCompanies: response.data.total_companies,
                totalAdmins: response.data.total_admins,
                totalInternships: response.data.total_internships,
                totalResumes: response.data.total_resumes,
                activeInternships: response.data.active_internships,
                averageMatchScore: response.data.average_match_score ?? null,
            });
        } catch (err) {
            console.error('Error fetching analytics:', err);
            setError(err.response?.data?.detail || 'Could not load analytics');
        } finally {
            setLoading(false);
        }
    };

    const { totalUsers, totalStudents, totalCompanies, totalAdmins, totalInternships, activeInternships } = stats;

    return (
        <Layout>
            <PageHeader title="Analytics" />
            {error && (
                <Alert
                    severity="error"
                    action={
                        <Button color="inherit" size="small" onClick={fetchAnalytics}>
                            Try again
                        </Button>
                    }
                >
                    {error}
                </Alert>
            )}
            {loading && <RowsSkeleton rows={5} />}
            {!loading && !error && (
                <Box sx={{ maxWidth: 720 }}>
                    <Typography variant="h2">Average match</Typography>
                    <Typography sx={{ fontSize: '2.5rem', fontWeight: 700, lineHeight: 1.2, letterSpacing: '-0.02em' }}>
                        {stats.averageMatchScore === null ? 'None yet' : `${stats.averageMatchScore}%`}
                    </Typography>
                    <Typography color="text.secondary">
                        {stats.averageMatchScore === null
                            ? 'No matches have been worked out.'
                            : 'Across every student and internship.'}
                    </Typography>

                    <Typography variant="h2" sx={{ mt: 5, mb: 0.5 }}>
                        Accounts, {totalUsers.toLocaleString()}
                    </Typography>
                    <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
                        <Share name="Students" part={totalStudents} whole={totalUsers} />
                        <Share name="Companies" part={totalCompanies} whole={totalUsers} />
                        <Share name="Admins" part={totalAdmins} whole={totalUsers} />
                    </Box>

                    <Typography variant="h2" sx={{ mt: 5, mb: 0.5 }}>
                        Activity
                    </Typography>
                    <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
                        <Share
                            name="Open internships"
                            part={activeInternships}
                            whole={totalInternships}
                            note={`of ${totalInternships.toLocaleString()}`}
                        />
                        <Share
                            name="Resumes uploaded"
                            part={stats.totalResumes}
                            whole={Math.max(stats.totalResumes, totalStudents)}
                            note={`from ${totalStudents.toLocaleString()} students`}
                        />
                    </Box>
                </Box>
            )}
        </Layout>
    );
};

export default Analytics;
