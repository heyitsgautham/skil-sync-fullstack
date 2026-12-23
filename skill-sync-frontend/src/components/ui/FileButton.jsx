import { Button } from '@mui/material';
import { visuallyHidden } from '@mui/utils';
import { color } from '../../theme';

/** A file input that looks like a button. The input takes the focus and the clicks, so the label is no control itself. */
const FileButton = ({ children, disabled, variant = 'outlined', ...input }) => (
    <Button
        component="label"
        role={undefined}
        tabIndex={-1}
        variant={variant}
        disabled={disabled}
        sx={{
            ...(variant === 'outlined' && { background: '#fff' }),
            '&:focus-within': { outline: `2px solid ${color.accent}`, outlineOffset: 2 },
        }}
    >
        {children}
        <input type="file" disabled={disabled} style={visuallyHidden} {...input} />
    </Button>
);

export default FileButton;
