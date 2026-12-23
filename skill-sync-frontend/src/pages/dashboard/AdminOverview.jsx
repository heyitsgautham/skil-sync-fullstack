import { Alert, Box, Button, CircularProgress, Typography } from '@mui/material';
import PageHeader from '../../components/ui/PageHeader';
import { color } from '../../theme';

const Tool = ({ title, children, button }) => (
    <Box
        component="li"
        sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'minmax(0, 1fr) auto' },
            gap: 2,
            alignItems: 'center',
            py: 2.25,
            borderBottom: `1px solid ${color.line}`,
        }}
    >
        <Box>
            <Typography variant="h3">{title}</Typography>
            <Typography component="div" variant="body2" color="text.secondary" sx={{ maxWidth: '64ch' }}>
                {children}
            </Typography>
        </Box>
        {button}
    </Box>
);

const busyIcon = (busy) => (busy ? <CircularProgress size={16} color="inherit" /> : null);

const readiness = ({ resumes }) => {
    const waiting = Math.max(0, resumes.total - resumes.with_embeddings);
    if (resumes.total === 0) return { severity: 'info', text: 'No resumes uploaded yet' };
    if (waiting === 0) return { severity: 'success', text: `All ${resumes.total} resumes are ready for matching` };
    return { severity: 'warning', text: `${waiting} of ${resumes.total} resumes are not ready for matching` };
};

/** An admin's first screen: whether matching is healthy, and the three tools that repair it. */
const AdminOverview = ({
    systemStatus,
    isRecomputing,
    recomputeResult,
    isClearingChroma,
    isReindexing,
    setClearChromaDialog,
    setReindexDialog,
    handleRecomputeEmbeddings,
}) => {
    const state = systemStatus?.resumes && readiness(systemStatus);
    const facts = [
        ['Resumes', systemStatus?.resumes?.total],
        ['Open internships', systemStatus?.internships?.active],
        ['Matches worked out', systemStatus?.matches?.total],
    ].filter(([, value]) => value !== undefined);

    return (
        <>
            <PageHeader title="Overview" />
            {state && (
                <Alert severity={state.severity} sx={{ mb: 3 }}>
                    {state.text}
                </Alert>
            )}
            {facts.length > 0 && (
                <Box component="dl" sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 6, rowGap: 2, m: 0, mb: 5 }}>
                    {facts.map(([name, value]) => (
                        <Box key={name}>
                            <Typography component="dt" variant="body2" color="text.secondary">
                                {name}
                            </Typography>
                            <Typography component="dd" sx={{ m: 0, fontSize: '1.375rem', fontWeight: 700 }}>
                                {value.toLocaleString()}
                            </Typography>
                        </Box>
                    ))}
                </Box>
            )}
            <Typography variant="h2" sx={{ mb: 1 }}>
                Matching tools
            </Typography>
            <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, borderTop: `1px solid ${color.line}` }}>
                <Tool
                    title="Refresh matches"
                    button={
                        <Button
                            variant="contained"
                            onClick={handleRecomputeEmbeddings}
                            disabled={isRecomputing}
                            startIcon={busyIcon(isRecomputing)}
                        >
                            {isRecomputing ? 'Refreshing' : 'Refresh matches'}
                        </Button>
                    }
                >
                    Works out every match again, reusing resumes and internships that haven&apos;t changed.
                    {recomputeResult && (
                        <Box role="status" sx={{ mt: 1, color: color.ink }}>
                            Resumes: {recomputeResult.resumes.cached} reused, {recomputeResult.resumes.recomputed} read
                            again. Internships: {recomputeResult.internships.cached} reused,{' '}
                            {recomputeResult.internships.recomputed} read again. Matches:{' '}
                            {recomputeResult.matches.recalculated} worked out.
                        </Box>
                    )}
                </Tool>
                <Tool
                    title="Read every resume again"
                    button={
                        <Button
                            variant="outlined"
                            onClick={() => setReindexDialog(true)}
                            disabled={isReindexing}
                            startIcon={busyIcon(isReindexing)}
                        >
                            {isReindexing ? 'Reading resumes' : 'Read again'}
                        </Button>
                    }
                >
                    Extracts each resume file from scratch. Takes 2 to 5 minutes and uses Gemini credits.
                </Tool>
                <Tool
                    title="Clear matching data"
                    button={
                        <Button
                            variant="outlined"
                            color="error"
                            onClick={() => setClearChromaDialog(true)}
                            disabled={isClearingChroma}
                            startIcon={busyIcon(isClearingChroma)}
                            sx={{ color: 'error.main' }}
                        >
                            {isClearingChroma ? 'Clearing' : 'Clear data'}
                        </Button>
                    }
                >
                    Deletes every match. Nobody sees a ranking until matches are refreshed.
                </Tool>
            </Box>
        </>
    );
};

export default AdminOverview;
