import { Checkbox, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import SkillMark from '../../components/ui/SkillMark';
import { applicationStatus } from '../../services/applicationStatus';
import { splitSkills } from '../../services/skills';
import { color } from '../../theme';
import CandidateName from './CandidateName';

const stickyCell = (left) => ({ position: 'sticky', left, zIndex: 1, background: 'inherit' });

/** Every ranked candidate against every required skill. Wide skill lists scroll under the fixed name column. */
const SkillsGrid = ({
    rows,
    candidates,
    requiredSkills,
    anonymized,
    selectedIds,
    onToggle,
    onToggleAll,
    onOpen,
    onOpenFlag,
}) => {
    const skillsOf = (candidate) =>
        new Set(splitSkills(requiredSkills, candidate.match_details?.matched_required_skills).matched);
    const counts = new Map(requiredSkills.map((skill) => [skill, 0]));
    candidates.forEach((candidate) => skillsOf(candidate).forEach((skill) => counts.set(skill, counts.get(skill) + 1)));

    return (
        // relative keeps the marks' hidden labels inside the scroll area, so they never widen the page
        <TableContainer sx={{ position: 'relative' }}>
            <Table sx={{ minWidth: 440 + requiredSkills.length * 72 }}>
                <TableHead>
                    <TableRow sx={{ background: '#fff', '& th': { verticalAlign: 'bottom' } }}>
                        <TableCell padding="none" sx={{ width: 44, ...stickyCell(0) }}>
                            <Checkbox
                                size="small"
                                checked={selectedIds.size === candidates.length}
                                indeterminate={selectedIds.size > 0 && selectedIds.size < candidates.length}
                                onChange={onToggleAll}
                                slotProps={{ input: { 'aria-label': 'Select every candidate' } }}
                            />
                        </TableCell>
                        <TableCell sx={{ width: 200, ...stickyCell(44) }}>Candidate</TableCell>
                        <TableCell sx={{ width: 76 }}>Match</TableCell>
                        {requiredSkills.map((skill) => (
                            <TableCell key={skill} align="center" sx={{ px: 0.75 }}>
                                <Typography
                                    component="span"
                                    sx={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: color.ink }}
                                >
                                    {skill}
                                </Typography>{' '}
                                <span style={{ fontSize: '0.8125rem' }}>
                                    {counts.get(skill)} of {candidates.length}
                                </span>
                            </TableCell>
                        ))}
                        <TableCell sx={{ width: 112 }}>Status</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {rows.map((candidate) => {
                        const isSelected = selectedIds.has(candidate.candidate_id);
                        const matched = skillsOf(candidate);
                        const status = candidate.has_applied && applicationStatus(candidate.application_status);
                        return (
                            <TableRow
                                key={candidate.candidate_id}
                                selected={isSelected}
                                sx={{
                                    background: '#fff',
                                    '&:hover': { background: '#f8faf9' },
                                    '&.Mui-selected, &.Mui-selected:hover': { background: '#eef5f1' },
                                }}
                            >
                                <TableCell padding="none" sx={stickyCell(0)}>
                                    <Checkbox
                                        size="small"
                                        checked={isSelected}
                                        onChange={() => onToggle(candidate.candidate_id)}
                                        slotProps={{ input: { 'aria-label': `Select ${candidate.displayName}` } }}
                                    />
                                </TableCell>
                                <TableCell sx={stickyCell(44)}>
                                    <CandidateName
                                        candidate={candidate}
                                        anonymized={anonymized}
                                        onOpen={onOpen}
                                        onOpenFlag={onOpenFlag}
                                    />
                                </TableCell>
                                <TableCell sx={{ fontSize: '1.0625rem !important', fontWeight: 700 }}>
                                    {Math.round(candidate.match_score)}%
                                </TableCell>
                                {requiredSkills.map((skill) => (
                                    <TableCell key={skill} align="center" sx={{ px: 0.75 }}>
                                        <SkillMark skill={skill} has={matched.has(skill)} />
                                    </TableCell>
                                ))}
                                <TableCell
                                    sx={{
                                        color: status?.tone || 'text.secondary',
                                        fontWeight: status?.tone === 'primary.main' ? 600 : 400,
                                    }}
                                >
                                    {status ? status.label : 'Not applied'}
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </TableContainer>
    );
};

export default SkillsGrid;
