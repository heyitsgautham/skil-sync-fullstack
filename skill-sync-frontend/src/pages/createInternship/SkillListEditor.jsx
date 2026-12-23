import { Box, Button, Chip, IconButton, TextField, Tooltip, Typography } from '@mui/material';
import DownIcon from '@mui/icons-material/ArrowDownward';
import UpIcon from '@mui/icons-material/ArrowUpward';
import { color } from '../../theme';

const LISTS = {
    required: { title: 'Required', moveTo: 'preferred', MoveIcon: DownIcon },
    preferred: { title: 'Nice to have', moveTo: 'required', MoveIcon: UpIcon },
};

/** One skill list on the posting form: add skills, remove them, or move them to the other list. */
const SkillListEditor = ({ type, skills, input, setInput, loading, onAdd, onKeyPress, onRemove, onMove }) => {
    const { title, moveTo, MoveIcon } = LISTS[type];
    return (
        <Box sx={{ mb: 3 }}>
            <Typography variant="h3" component="h3" sx={{ mb: 1 }}>
                {title}
                {skills.length > 0 && `, ${skills.length}`}
            </Typography>
            {skills.length > 0 && (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1.5 }}>
                    {skills.map((skill) => (
                        <Chip
                            key={skill}
                            label={skill}
                            onDelete={() => onRemove(skill, type)}
                            icon={
                                <Tooltip title={`Move to ${LISTS[moveTo].title.toLowerCase()}`}>
                                    <IconButton
                                        size="small"
                                        aria-label={`Move ${skill} to ${LISTS[moveTo].title.toLowerCase()}`}
                                        onClick={() => onMove(skill, type)}
                                        sx={{ p: 0.25 }}
                                    >
                                        <MoveIcon sx={{ fontSize: 15 }} />
                                    </IconButton>
                                </Tooltip>
                            }
                            sx={type === 'required' ? { background: color.has, color: color.hasInk } : undefined}
                        />
                    ))}
                </Box>
            )}
            <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField
                    size="small"
                    id={`${type}SkillInput`}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => onKeyPress(e, type)}
                    disabled={loading}
                    placeholder="Add a skill"
                    slotProps={{ htmlInput: { 'aria-label': `Add a ${type} skill` } }}
                    sx={{ flex: 1, maxWidth: 320 }}
                />
                <Button variant="outlined" onClick={() => onAdd(type)} disabled={loading || !input.trim()}>
                    Add
                </Button>
            </Box>
        </Box>
    );
};

export default SkillListEditor;
