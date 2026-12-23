import CheckIcon from '@mui/icons-material/Check';
import { Box } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { splitSkills } from '../../services/skills';
import { color } from '../../theme';

/**
 * Skills as small tags. Given `matched`, the ones in it are filled and ticked and the rest are dashed.
 * Without it, no one's skills are known and every tag looks the same.
 */
const SkillTags = ({ skills = [], matched, label }) => {
    if (skills.length === 0) return null;
    const has = matched && new Set(splitSkills(skills, matched).matched);
    return (
        <Box
            component="ul"
            aria-label={label}
            sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, listStyle: 'none', p: 0, m: 0 }}
        >
            {skills.map((skill) => {
                const state = has ? (has.has(skill) ? 'has' : 'missing') : 'plain';
                return (
                    <Box
                        component="li"
                        key={skill}
                        sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 0.5,
                            px: 1,
                            py: '3px',
                            borderRadius: '6px',
                            border: '1px solid transparent',
                            fontSize: '0.8125rem',
                            fontWeight: 500,
                            overflowWrap: 'anywhere',
                            ...{
                                has: { background: color.has, color: color.hasInk },
                                missing: { border: `1px dashed ${color.lineStrong}`, color: color.muted },
                                plain: { background: color.panel, color: color.ink },
                            }[state],
                        }}
                    >
                        {state === 'has' && <CheckIcon aria-hidden sx={{ fontSize: 14 }} />}
                        {skill}
                        {state === 'missing' && <span style={visuallyHidden}>, missing</span>}
                    </Box>
                );
            })}
        </Box>
    );
};

export default SkillTags;
