import CheckIcon from '@mui/icons-material/Check';
import { Box } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { color } from '../../theme';

/** One cell of the skills grid: filled with a tick when the skill is there, a dashed outline when it is not. */
const SkillMark = ({ skill, has }) => (
    <Box
        component="span"
        sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 32,
            height: 26,
            borderRadius: '6px',
            verticalAlign: 'middle',
            ...(has ? { background: color.has, color: color.hasInk } : { border: `1px dashed ${color.lineStrong}` }),
        }}
    >
        {has && <CheckIcon aria-hidden sx={{ fontSize: 17 }} />}
        <span style={visuallyHidden}>{`${has ? 'Has' : 'Missing'} ${skill}`}</span>
    </Box>
);

export default SkillMark;
