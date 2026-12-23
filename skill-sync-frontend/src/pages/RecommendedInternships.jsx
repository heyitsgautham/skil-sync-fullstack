import { useEffect, useMemo, useState } from 'react';
import { Alert, Button } from '@mui/material';
import { Link, useSearchParams } from 'react-router-dom';
import FilterPanel from '../components/FilterPanel';
import InternshipApplicationDialog from '../components/InternshipApplicationDialog';
import InternshipRow, { AppliedMark, InternshipRows, MatchScore } from '../components/InternshipRow';
import Layout from '../components/Layout';
import PaginationControls from '../components/PaginationControls';
import SortControls from '../components/SortControls';
import EmptyState from '../components/ui/EmptyState';
import Notice from '../components/ui/Notice';
import PageHeader from '../components/ui/PageHeader';
import RowsSkeleton from '../components/ui/RowsSkeleton';
import apiClient from '../services/api';
import InternshipDetailsDialog from './internshipList/InternshipDetailsDialog';

const PAGE_SIZES = [10, 25, 50];

const RecommendedInternships = () => {
    const [ownSkills, setOwnSkills] = useState();
    const [detailsOf, setDetailsOf] = useState(null);
    const [chosen, setChosen] = useState(null);
    const [notice, setNotice] = useState('');
    const [searchParams, setSearchParams] = useSearchParams();

    // Pagination state
    const [page, setPage] = useState(parseInt(searchParams.get('page')) || 1);
    const [pageSize, setPageSize] = useState(() => {
        const asked = parseInt(searchParams.get('pageSize'));
        return PAGE_SIZES.includes(asked) ? asked : 10; // links saved before the redesign can say 5
    });

    // Filter state
    const [filters, setFilters] = useState({
        minScore: parseInt(searchParams.get('minScore')) || 0,
        maxScore: parseInt(searchParams.get('maxScore')) || 100,
        skills: searchParams.get('skills')?.split(',').filter(Boolean) || [],
        location: searchParams.get('location') || '',
        daysPosted: searchParams.get('daysPosted') || '',
    });

    // Sort state
    const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'score');
    const [sortOrder, setSortOrder] = useState(searchParams.get('sortOrder') || 'desc');

    const [allRecommendations, setAllRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch recommendations only once on mount
    useEffect(() => {
        fetchRecommendations();
        apiClient
            .get('/profile/me')
            .then((response) => setOwnSkills(response.data.skills || undefined))
            .catch((err) => console.error('Error fetching profile:', err));
    }, []);

    // Update URL params when filters change (for state persistence)
    useEffect(() => {
        const params = new URLSearchParams();
        params.set('page', page);
        params.set('pageSize', pageSize);
        if (filters.minScore > 0) params.set('minScore', filters.minScore);
        if (filters.maxScore < 100) params.set('maxScore', filters.maxScore);
        if (filters.skills.length > 0) params.set('skills', filters.skills.join(','));
        if (filters.location) params.set('location', filters.location);
        if (filters.daysPosted) params.set('daysPosted', filters.daysPosted);
        params.set('sortBy', sortBy);
        params.set('sortOrder', sortOrder);
        setSearchParams(params, { replace: true });
    }, [page, pageSize, filters, sortBy, sortOrder, setSearchParams]);

    // The API sends every match at once, so filtering, sorting and paging happen here
    const matching = useMemo(() => {
        const isShown = (item) => {
            const score = item.match_score || 0;
            if (score < filters.minScore || score > filters.maxScore) return false;
            if (filters.skills.length > 0 && !item.required_skills?.some((skill) => filters.skills.includes(skill))) {
                return false;
            }
            if (filters.location && !item.location?.toLowerCase().includes(filters.location.toLowerCase()))
                return false;
            if (filters.daysPosted) {
                const daysAgo = (Date.now() - new Date(item.posted_date || item.created_at)) / 86_400_000;
                if (Math.floor(daysAgo) > Number(filters.daysPosted)) return false;
            }
            return true;
        };
        const valueOf = {
            score: (item) => item.match_score || 0,
            date: (item) => new Date(item.posted_date || item.created_at).getTime(),
            title: (item) => item.title?.toLowerCase() || '',
        };
        const value = valueOf[sortBy] || valueOf.score;
        const direction = sortOrder === 'asc' ? 1 : -1;
        return allRecommendations
            .filter(isShown)
            .sort((a, b) => (value(a) > value(b) ? direction : value(a) < value(b) ? -direction : 0));
    }, [allRecommendations, filters, sortBy, sortOrder]);

    const total = matching.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const currentPage = Math.min(page, totalPages);
    const recommendations = matching.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const availableSkills = useMemo(
        () => [...new Set(allRecommendations.flatMap((item) => item.required_skills || []))].sort(),
        [allRecommendations],
    );

    const fetchRecommendations = async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await apiClient.get('/internship/match', {
                params: { top_k: 50 }, // Max allowed by endpoint
            });
            setAllRecommendations(response.data || []);
        } catch (err) {
            console.error('Error fetching recommendations:', err);

            // Handle different error response formats
            let errorMessage = 'Failed to fetch recommendations';

            if (err.response?.data?.detail) {
                // If detail is an array (validation errors), format it
                if (Array.isArray(err.response.data.detail)) {
                    errorMessage = err.response.data.detail
                        .map((e) => e.msg || e.message || JSON.stringify(e))
                        .join(', ');
                } else if (typeof err.response.data.detail === 'string') {
                    errorMessage = err.response.data.detail;
                } else {
                    errorMessage = JSON.stringify(err.response.data.detail);
                }
            }

            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (newFilters) => {
        setFilters(newFilters);
        setPage(1); // Reset to first page when filters change
    };

    const handleClearFilters = () => {
        setFilters({
            minScore: 0,
            maxScore: 100,
            skills: [],
            location: '',
            daysPosted: '',
        });
        setPage(1);
    };

    const handleSortChange = ({ sortBy: newSortBy, sortOrder: newSortOrder }) => {
        setSortBy(newSortBy);
        setSortOrder(newSortOrder);
        setPage(1); // Reset to first page when sort changes
    };

    const handlePageChange = (newPage) => {
        setPage(newPage);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handlePageSizeChange = (newPageSize) => {
        setPageSize(newPageSize);
        setPage(1); // Reset to first page when page size changes
    };

    const nothingFetched = allRecommendations.length === 0;

    return (
        <Layout>
            <PageHeader title="Recommended">Internships that fit your resume, best match first.</PageHeader>

            {loading && <RowsSkeleton rows={4} height={130} />}
            {!loading && error && (
                <Alert
                    severity="error"
                    action={
                        error.includes('resume') ? (
                            <Button color="inherit" size="small" component={Link} to="/resume-intelligence">
                                Upload resume
                            </Button>
                        ) : (
                            <Button color="inherit" size="small" onClick={fetchRecommendations}>
                                Try again
                            </Button>
                        )
                    }
                >
                    {error}
                </Alert>
            )}
            {!loading && !error && !nothingFetched && (
                <FilterPanel
                    filters={filters}
                    onFilterChange={handleFilterChange}
                    onClear={handleClearFilters}
                    availableSkills={availableSkills}
                    actions={<SortControls sortBy={sortBy} sortOrder={sortOrder} onSortChange={handleSortChange} />}
                />
            )}
            {!loading && !error && total === 0 && nothingFetched && (
                <EmptyState
                    title="No matches yet"
                    action={
                        <>
                            <Button variant="contained" component={Link} to="/resume-intelligence">
                                Upload resume
                            </Button>
                            <Button variant="outlined" onClick={fetchRecommendations}>
                                Check again
                            </Button>
                        </>
                    }
                >
                    Matches come from the skills in your resume. If you just uploaded one, give it a moment.
                </EmptyState>
            )}
            {!loading && !error && total === 0 && !nothingFetched && (
                <EmptyState
                    title="Nothing fits these filters"
                    action={
                        <Button variant="outlined" onClick={handleClearFilters}>
                            Show everything
                        </Button>
                    }
                >
                    {allRecommendations.length} internships are hidden by them.
                </EmptyState>
            )}
            {!loading && !error && recommendations.length > 0 && (
                <>
                    <InternshipRows>
                        {recommendations.map((internship) => (
                            <InternshipRow
                                key={internship.id}
                                internship={internship}
                                ownSkills={ownSkills}
                                aside={<MatchScore score={internship.match_score || 0} />}
                                actions={
                                    <>
                                        <Button variant="outlined" onClick={() => setDetailsOf(internship)}>
                                            Details
                                        </Button>
                                        {internship.has_applied ? (
                                            <AppliedMark />
                                        ) : (
                                            <Button variant="contained" onClick={() => setChosen(internship)}>
                                                Apply
                                            </Button>
                                        )}
                                    </>
                                }
                            />
                        ))}
                    </InternshipRows>
                    <PaginationControls
                        page={currentPage}
                        totalPages={totalPages}
                        pageSize={pageSize}
                        total={total}
                        onPageChange={handlePageChange}
                        onPageSizeChange={handlePageSizeChange}
                        pageSizeOptions={PAGE_SIZES}
                    />
                </>
            )}

            <InternshipDetailsDialog
                detailsDialogOpen={Boolean(detailsOf)}
                setDetailsDialogOpen={() => setDetailsOf(null)}
                selectedInternship={detailsOf}
            />
            <InternshipApplicationDialog
                open={Boolean(chosen)}
                onClose={() => setChosen(null)}
                internship={chosen}
                onSuccess={(result) => {
                    setNotice(result.message);
                    fetchRecommendations();
                }}
            />
            <Notice open={Boolean(notice)} message={notice} severity="success" onClose={() => setNotice('')} />
        </Layout>
    );
};

export default RecommendedInternships;
