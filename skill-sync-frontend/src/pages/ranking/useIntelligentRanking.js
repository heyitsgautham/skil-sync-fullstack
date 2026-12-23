import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../../services/apiConfig';

// The API stops at 50 unless told otherwise, which hid people the overview had counted.
// ponytail: loads everyone at once, move paging to the server when a posting draws thousands
const EVERYONE = '10000';

const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` });

/** A profile link as typed by a student, made safe to open: https is added when the scheme is missing. */
export const ensureHttpProtocol = (url) => (!url || /^https?:\/\//.test(url) ? url : `https://${url}`);

/** Loads a company's internships, ranks candidates for the chosen one, and handles resumes and exports. */
export default function useIntelligentRanking() {
    const [searchParams, setSearchParams] = useSearchParams();
    const selectedId = searchParams.get('internship') || '';

    const [internships, setInternships] = useState([]);
    const [loadingInternships, setLoadingInternships] = useState(true);
    const [candidates, setCandidates] = useState([]);
    const [anonymized, setAnonymized] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [emptyMessage, setEmptyMessage] = useState('');
    const [scoringInfo, setScoringInfo] = useState(null);
    const [filters, setFilters] = useState({});
    const [totalBeforeFilter, setTotalBeforeFilter] = useState(0);
    const [selectedIds, setSelectedIds] = useState(() => new Set());
    const [exporting, setExporting] = useState(false);
    // Only the newest request may fill the grid, so switching internships quickly can't show the wrong people
    const latestRequest = useRef(0);

    const selected = internships.find((internship) => String(internship.id) === selectedId);

    useEffect(() => {
        const load = async () => {
            try {
                const response = await axios.get(`${API_BASE_URL}/internship/my-posts`, { headers: authHeaders() });
                setInternships(response.data || []);
            } catch (err) {
                console.error('Error fetching internships:', err);
                toast.error('Could not load your internships');
            } finally {
                setLoadingInternships(false);
            }
        };
        load();
    }, []);

    const rank = useCallback(async (internshipId, nextFilters) => {
        const request = ++latestRequest.current;
        setFilters(nextFilters);
        setLoading(true);
        setError('');
        setEmptyMessage('');
        setSelectedIds(new Set());
        try {
            const params = new URLSearchParams({ limit: EVERYONE, only_applicants: 'false' });
            Object.entries(nextFilters).forEach(([key, value]) => {
                if (value !== undefined && value !== null && value !== '') params.append(key, String(value));
            });
            const { data } = await axios.post(
                `${API_BASE_URL}/filter/rank-candidates/${internshipId}?${params}`,
                {},
                { headers: authHeaders() },
            );
            if (request !== latestRequest.current) return;
            const isAnonymized = Boolean(data.anonymization_enabled);
            const ranked = (data.ranked_candidates || []).map((candidate, index) => ({
                ...candidate,
                flag_reason_text: candidate.flag_reason_text?.replace('Mobile number', 'mobile number'),
                displayName: isAnonymized ? `Candidate ${index + 1}` : candidate.candidate_name,
            }));
            setCandidates(ranked);
            setAnonymized(isAnonymized);
            setScoringInfo(data.scoring_info || null);
            setTotalBeforeFilter(data.total_before_filter || data.total_candidates || ranked.length);
            if (ranked.length === 0) {
                setEmptyMessage(
                    data.total_before_filter > 0
                        ? 'No one fits these filters. Widen or clear them to see more people.'
                        : 'No matches have been worked out for this internship yet.',
                );
            }
        } catch (err) {
            if (request !== latestRequest.current) return;
            console.error('Error ranking candidates:', err);
            setCandidates([]);
            setError(err.response?.data?.detail || 'Could not rank candidates');
        } finally {
            if (request === latestRequest.current) setLoading(false);
        }
    }, []);

    // Picking an internship, or arriving on a link to one, is enough to rank its candidates
    const activeFilters = useRef(filters);
    activeFilters.current = filters;
    useEffect(() => {
        // A ranking still on its way belongs to the internship we just left
        latestRequest.current += 1;
        setCandidates([]);
        setError('');
        setEmptyMessage('');
        setLoading(false);
        if (selectedId) rank(selectedId, activeFilters.current);
    }, [selectedId, rank]);

    const requiredSkills = useMemo(() => {
        if (selected?.required_skills?.length) return selected.required_skills;
        const details = candidates[0]?.match_details;
        return [...(details?.matched_required_skills || []), ...(details?.missing_required_skills || [])];
    }, [selected, candidates]);

    const toggleSelected = (candidateId) =>
        setSelectedIds((previous) => {
            const next = new Set(previous);
            if (!next.delete(candidateId)) next.add(candidateId);
            return next;
        });

    const toggleAll = () =>
        setSelectedIds((previous) =>
            previous.size === candidates.length ? new Set() : new Set(candidates.map((c) => c.candidate_id)),
        );

    const viewResume = async (candidate) => {
        const id = 'resume-fetch';
        toast.loading('Opening resume', { id });
        try {
            const { data } = await axios.get(`${API_BASE_URL}/recommendations/resume/${candidate.student_id}`, {
                headers: authHeaders(),
                params: { internship_id: selectedId },
            });
            if (data.storage_type === 's3') {
                window.open(data.url, '_blank');
            } else {
                const file = await axios.get(data.url, { headers: authHeaders(), responseType: 'blob' });
                // Resumes can be PDF, Word or plain text, so keep the type the server sent
                const blob = new Blob([file.data], { type: file.headers?.['content-type'] || 'application/pdf' });
                const blobUrl = window.URL.createObjectURL(blob);
                window.open(blobUrl, '_blank');
                setTimeout(() => window.URL.revokeObjectURL(blobUrl), 60000);
            }
            toast.success(
                data.anonymized === true ? 'Opened a copy with personal details removed' : 'Resume opened in a new tab',
                { id },
            );
        } catch (err) {
            console.error('Error fetching resume:', err);
            toast.error(err.response?.data?.detail || 'Could not open the resume', { id });
        }
    };

    const exportCandidates = async (format) => {
        setExporting(true);
        try {
            const response = await axios.get(`${API_BASE_URL}/filter/export-candidates/${selectedId}`, {
                params: {
                    format,
                    export_type: 'filtered',
                    only_applicants: false,
                    // The export route has its own names for the same filters, and none for hiding duplicates
                    min_score: filters.min_match_score,
                    max_score: filters.max_match_score,
                    experience_min: filters.min_experience,
                    experience_max: filters.max_experience,
                },
                headers: authHeaders(),
                responseType: 'blob',
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
            link.href = url;
            link.download = `${(selected?.title || 'Internship').replace(/ /g, '_')}_Candidates_${date}.${format}`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            const note = filters.exclude_flagged ? ', with possible duplicates included' : '';
            toast.success(`Exported to ${format.toUpperCase()}${note}`);
        } catch (err) {
            console.error('Export error:', err);
            toast.error(err.response?.data?.detail || 'Could not export candidates');
        } finally {
            setExporting(false);
        }
    };

    return {
        internships,
        loadingInternships,
        selectedId,
        selected,
        selectInternship: (id) => setSearchParams({ internship: String(id) }),
        candidates,
        requiredSkills,
        anonymized,
        loading,
        error,
        emptyMessage,
        scoringInfo,
        filters,
        totalBeforeFilter,
        applyFilters: (next) => (selectedId ? rank(selectedId, next) : setFilters(next)),
        retry: () => rank(selectedId, filters),
        selectedCandidates: candidates.filter((c) => selectedIds.has(c.candidate_id)),
        selectedIds,
        toggleSelected,
        toggleAll,
        deselect: (ids) => setSelectedIds((previous) => new Set([...previous].filter((id) => !ids.includes(id)))),
        viewResume,
        exportCandidates,
        exporting,
    };
}
