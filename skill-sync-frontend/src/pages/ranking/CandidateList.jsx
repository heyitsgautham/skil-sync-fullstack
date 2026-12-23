import { Box, Checkbox, FormControlLabel, Typography } from '@mui/material';
import SkillTags from '../../components/ui/SkillTags';
import { skillCount, splitSkills } from '../../services/skills';
import { color } from '../../theme';
import CandidateName from './CandidateName';

/** The same comparison on a phone: one candidate per row, their skills in the same order every time. */
const CandidateList = ({
    rows,
    candidates,
    requiredSkills,
    anonymized,
    selectedIds,
    onToggle,
    onToggleAll,
    onOpen,
    onOpenFlag,
}) => (
    <>
        <FormControlLabel
            control={
                <Checkbox
                    checked={selectedIds.size === candidates.length}
                    indeterminate={selectedIds.size > 0 && selectedIds.size < candidates.length}
                    onChange={onToggleAll}
                />
            }
            label={`Select all ${candidates.length}`}
        />
        <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, borderTop: `1px solid ${color.line}` }}>
            {rows.map((candidate) => {
                const { matched } = splitSkills(requiredSkills, candidate.match_details?.matched_required_skills);
                return (
                    <Box
                        component="li"
                        key={candidate.candidate_id}
                        sx={{ py: 1.75, borderBottom: `1px solid ${color.line}` }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                            <Checkbox
                                checked={selectedIds.has(candidate.candidate_id)}
                                onChange={() => onToggle(candidate.candidate_id)}
                                slotProps={{ input: { 'aria-label': `Select ${candidate.displayName}` } }}
                                sx={{ ml: -1.25, mt: -1 }}
                            />
                            <Box sx={{ flex: 1, minWidth: 0 }}>
                                <CandidateName
                                    candidate={candidate}
                                    anonymized={anonymized}
                                    onOpen={onOpen}
                                    onOpenFlag={onOpenFlag}
                                />
                            </Box>
                            <Box sx={{ textAlign: 'right' }}>
                                <Typography sx={{ fontSize: '1.125rem', fontWeight: 700, lineHeight: 1.3 }}>
                                    {Math.round(candidate.match_score)}%
                                </Typography>
                                <Typography color="text.secondary" sx={{ fontSize: '0.8125rem' }}>
                                    {skillCount(matched.length, requiredSkills.length)}
                                </Typography>
                            </Box>
                        </Box>
                        <Box sx={{ mt: 1.25 }}>
                            <SkillTags skills={requiredSkills} matched={matched} label="Required skills" />
                        </Box>
                    </Box>
                );
            })}
        </Box>
    </>
);

export default CandidateList;
