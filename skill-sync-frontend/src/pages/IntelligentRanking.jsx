import { useState } from 'react';
import DownloadIcon from '@mui/icons-material/FileDownloadOutlined';
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    FormControl,
    InputLabel,
    ListItemText,
    Menu,
    MenuItem,
    Select,
    Typography,
    useMediaQuery,
    useTheme,
} from '@mui/material';
import { Link } from 'react-router-dom';
import ActiveFilters from '../components/ActiveFilters';
import CandidateFilters from '../components/CandidateFilters';
import FlaggedCandidatesModal from '../components/FlaggedCandidatesModal';
import Layout from '../components/Layout';
import PaginationControls from '../components/PaginationControls';
import SendEmailModal from '../components/SendEmailModal';
import EmptyState from '../components/ui/EmptyState';
import PageHeader from '../components/ui/PageHeader';
import RowsSkeleton from '../components/ui/RowsSkeleton';
import CandidateDrawer from './ranking/CandidateDrawer';
import CandidateList from './ranking/CandidateList';
import SkillsGrid from './ranking/SkillsGrid';
import useIntelligentRanking from './ranking/useIntelligentRanking';

const IntelligentRanking = () => {
    const ranking = useIntelligentRanking();
    const { candidates, selected, selectedId, internships, loadingInternships, loading, anonymized } = ranking;
    const theme = useTheme();
    const isPhone = useMediaQuery(theme.breakpoints.down('md'));

    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(25);
    // The open detail belongs to one internship, so moving to another closes it
    const [open, setOpen] = useState(null);
    const openCandidate = (candidate) => setOpen(candidate && { id: candidate.candidate_id, internshipId: selectedId });
    const [flagged, setFlagged] = useState(null);
    // The email being written keeps the internship it was opened for, even if the page moves to another
    const [draft, setDraft] = useState(null);
    const [exportAnchor, setExportAnchor] = useState(null);

    const totalPages = Math.max(1, Math.ceil(candidates.length / pageSize));
    const currentPage = Math.min(page, totalPages);
    const rows = candidates.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    const openIndex = open?.internshipId === selectedId ? candidates.findIndex((c) => c.candidate_id === open.id) : -1;
    const selectedCount = ranking.selectedIds.size;

    const listProps = {
        rows,
        candidates,
        requiredSkills: ranking.requiredSkills,
        anonymized,
        selectedIds: ranking.selectedIds,
        onToggle: ranking.toggleSelected,
        onToggleAll: ranking.toggleAll,
        onOpen: openCandidate,
        onOpenFlag: setFlagged,
    };

    const exportAs = (format) => {
        setExportAnchor(null);
        ranking.exportCandidates(format);
    };

    const facts = [selected?.location, selected?.duration, selected?.stipend].filter(Boolean).join(', ');

    return (
        <Layout>
            <PageHeader title="Candidates">
                Compare everyone against the skills an internship asks for. Best match first.
            </PageHeader>

            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, mb: 2.5 }}>
                <FormControl sx={{ width: { xs: '100%', sm: 380 } }} size="small">
                    <InputLabel id="ranking-internship-label">Internship</InputLabel>
                    <Select
                        labelId="ranking-internship-label"
                        label="Internship"
                        value={selected ? String(selected.id) : ''}
                        onChange={(event) => {
                            setPage(1);
                            ranking.selectInternship(event.target.value);
                        }}
                        disabled={loadingInternships || internships.length === 0}
                    >
                        {internships.map((internship) => (
                            <MenuItem key={internship.id} value={String(internship.id)}>
                                {internship.title}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
                {facts && (
                    <Typography variant="body2" color="text.secondary">
                        {facts}
                    </Typography>
                )}
            </Box>

            {!loadingInternships && internships.length === 0 && (
                <EmptyState
                    title="Post an internship first"
                    action={
                        <Button variant="contained" component={Link} to="/internships/create">
                            Post an internship
                        </Button>
                    }
                >
                    Candidates are ranked against the skills in a posting, so there is no one to compare yet.
                </EmptyState>
            )}
            {!loadingInternships && internships.length > 0 && !selectedId && (
                <EmptyState title="Pick an internship to see its candidates">
                    Each required skill becomes a column, so you can see who has what without opening a resume.
                </EmptyState>
            )}

            {selectedId && (
                <CandidateFilters
                    onApplyFilters={(filters) => {
                        setPage(1);
                        ranking.applyFilters(filters);
                    }}
                    onReset={() => ranking.applyFilters({})}
                    scoringInfo={ranking.scoringInfo}
                    actions={
                        <>
                            <Button
                                variant="outlined"
                                startIcon={
                                    ranking.exporting ? (
                                        <CircularProgress size={16} color="inherit" />
                                    ) : (
                                        <DownloadIcon />
                                    )
                                }
                                aria-haspopup="true"
                                onClick={(event) => setExportAnchor(event.currentTarget)}
                                disabled={ranking.exporting || candidates.length === 0}
                            >
                                Export
                            </Button>
                            <Button
                                variant="contained"
                                disabled={selectedCount === 0}
                                onClick={() => setDraft({ people: ranking.selectedCandidates, internship: selected })}
                            >
                                {selectedCount === 0
                                    ? 'Email selected'
                                    : `Email ${selectedCount} ${selectedCount === 1 ? 'candidate' : 'candidates'}`}
                            </Button>
                        </>
                    }
                />
            )}
            <Menu anchorEl={exportAnchor} open={Boolean(exportAnchor)} onClose={() => setExportAnchor(null)}>
                <MenuItem onClick={() => exportAs('csv')}>
                    <ListItemText primary="CSV" secondary="Opens in any spreadsheet" />
                </MenuItem>
                <MenuItem onClick={() => exportAs('xlsx')}>
                    <ListItemText primary="Excel (XLSX)" secondary="Keeps the formatting" />
                </MenuItem>
            </Menu>

            {selectedId && (
                <ActiveFilters
                    filters={ranking.filters}
                    totalCandidates={candidates.length}
                    totalBeforeFilter={ranking.totalBeforeFilter}
                />
            )}

            {loading && <RowsSkeleton rows={8} />}
            {!loading && ranking.error && (
                <Alert
                    severity="error"
                    action={
                        <Button color="inherit" size="small" onClick={ranking.retry}>
                            Try again
                        </Button>
                    }
                >
                    {ranking.error}
                </Alert>
            )}
            {!loading && ranking.emptyMessage && (
                <EmptyState title="No candidates to show">{ranking.emptyMessage}</EmptyState>
            )}

            {!loading && candidates.length > 0 && (
                <>
                    {isPhone ? <CandidateList {...listProps} /> : <SkillsGrid {...listProps} />}
                    <PaginationControls
                        page={currentPage}
                        totalPages={totalPages}
                        pageSize={pageSize}
                        total={candidates.length}
                        onPageChange={setPage}
                        onPageSizeChange={(size) => {
                            setPageSize(size);
                            setPage(1);
                        }}
                        pageSizeOptions={[10, 25, 50]}
                    />
                </>
            )}

            <CandidateDrawer
                candidate={candidates[openIndex]}
                position={openIndex + 1}
                total={candidates.length}
                requiredSkills={ranking.requiredSkills}
                anonymized={anonymized}
                onClose={() => setOpen(null)}
                onMove={(step) => openCandidate(candidates[openIndex + step])}
                onViewResume={ranking.viewResume}
                onEmail={(candidate) => setDraft({ people: [candidate], internship: selected })}
                onOpenFlag={setFlagged}
            />
            {flagged && (
                <FlaggedCandidatesModal
                    open
                    onClose={() => setFlagged(null)}
                    candidateId={flagged.candidate_id}
                    flaggedWith={flagged.flagged_with}
                    flagReasons={flagged.flag_reasons}
                />
            )}
            {draft && (
                <SendEmailModal
                    open
                    onClose={() => setDraft(null)}
                    selectedCandidates={draft.people}
                    internshipTitle={draft.internship?.title || 'Internship'}
                    internshipId={draft.internship?.id}
                    onSendComplete={() => {
                        ranking.clearSelection();
                        setDraft(null);
                    }}
                />
            )}
        </Layout>
    );
};

export default IntelligentRanking;
