import { createTheme } from '@mui/material/styles';

/** One set of colours for every role. Green means "has it" and is the only accent. */
export const color = {
    ink: '#16231d',
    muted: '#52635b',
    line: '#dfe6e2',
    lineStrong: '#b9c5be',
    panel: '#f1f4f2',
    panelActive: '#dbe7e0',
    accent: '#0c5c41',
    accentDark: '#08402d',
    has: '#cfe6da',
    hasInk: '#0a4d36',
    warn: '#97460a',
    warnPanel: '#fdf1e3',
    danger: '#a3341f',
};

const focusRing = { outline: `2px solid ${color.accent}`, outlineOffset: 2 };

const theme = createTheme({
    palette: {
        primary: { main: color.accent, dark: color.accentDark, contrastText: '#fff' },
        secondary: { main: color.muted },
        success: { main: color.accent },
        warning: { main: color.warn },
        error: { main: color.danger },
        info: { main: color.muted },
        text: { primary: color.ink, secondary: color.muted },
        divider: color.line,
        background: { default: '#fff', paper: '#fff' },
        action: { hover: 'rgba(12, 92, 65, 0.05)', selected: 'rgba(12, 92, 65, 0.09)' },
    },
    shape: { borderRadius: 8 },
    typography: {
        fontFamily: '"Hanken Grotesk Variable", system-ui, sans-serif',
        fontSize: 14,
        h1: { fontSize: '1.625rem', fontWeight: 700, lineHeight: 1.2, letterSpacing: '-0.02em', textWrap: 'balance' },
        h2: { fontSize: '1.125rem', fontWeight: 650, lineHeight: 1.3, letterSpacing: '-0.01em' },
        h3: { fontSize: '1rem', fontWeight: 650, lineHeight: 1.35 },
        body1: { fontSize: '0.9375rem', lineHeight: 1.55 },
        body2: { fontSize: '0.875rem', lineHeight: 1.5 },
        button: { textTransform: 'none', fontWeight: 600, fontSize: '0.875rem' },
    },
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                body: { fontVariantNumeric: 'tabular-nums', WebkitFontSmoothing: 'antialiased' },
                a: { color: color.accent, textUnderlineOffset: '0.18em' },
                '::selection': { background: color.has, color: color.accentDark },
                ':focus-visible': focusRing,
            },
        },
        MuiButtonBase: {
            defaultProps: { disableRipple: true },
            styleOverrides: { root: { fontFamily: 'inherit', '&.Mui-focusVisible': focusRing } },
        },
        MuiButton: {
            defaultProps: { disableElevation: true },
            styleOverrides: {
                root: { padding: '8px 14px', lineHeight: 1.4, whiteSpace: 'nowrap' },
                outlined: { borderColor: color.lineStrong, color: color.ink, '&:hover': { borderColor: color.muted } },
            },
        },
        MuiPaper: { defaultProps: { elevation: 0 }, styleOverrides: { root: { backgroundImage: 'none' } } },
        MuiPopover: {
            styleOverrides: {
                paper: { border: `1px solid ${color.line}`, boxShadow: '0 8px 20px -6px rgba(22, 35, 29, 0.18)' },
            },
        },
        MuiDialog: {
            styleOverrides: {
                paper: { borderRadius: 12, boxShadow: '0 24px 60px -16px rgba(22, 35, 29, 0.35)' },
            },
        },
        MuiDialogTitle: {
            styleOverrides: { root: { fontSize: '1.125rem', fontWeight: 700, padding: '20px 24px 8px' } },
        },
        MuiDialogActions: { styleOverrides: { root: { padding: '12px 24px 20px' } } },
        MuiOutlinedInput: {
            styleOverrides: {
                root: {
                    background: '#fff',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: color.lineStrong },
                    '&:hover:not(.Mui-disabled) .MuiOutlinedInput-notchedOutline': { borderColor: color.muted },
                    '&.Mui-disabled': { background: color.panel },
                    '&.Mui-disabled .MuiOutlinedInput-notchedOutline': { borderColor: color.line },
                },
                input: {
                    '&::placeholder': { color: color.muted, opacity: 1 },
                    '&.Mui-disabled': { WebkitTextFillColor: color.ink },
                },
            },
        },
        MuiInputLabel: { styleOverrides: { root: { '&.Mui-disabled': { color: color.muted } } } },
        MuiFormHelperText: { styleOverrides: { root: { '&.Mui-disabled': { color: color.muted } } } },
        MuiAlert: {
            styleOverrides: {
                root: { borderRadius: 8, alignItems: 'center' },
                standardError: { background: '#fbeeea', color: '#6f2212' },
                standardWarning: { background: color.warnPanel, color: '#6b3207' },
                standardSuccess: { background: '#e4f1ea', color: color.accentDark },
                standardInfo: { background: color.panel, color: color.ink },
            },
        },
        MuiTableCell: {
            styleOverrides: {
                root: { borderColor: color.line, padding: '10px 12px', fontSize: '0.875rem' },
                head: { color: color.muted, fontWeight: 500, borderColor: color.lineStrong, lineHeight: 1.35 },
            },
        },
        MuiChip: { styleOverrides: { root: { borderRadius: 6, fontWeight: 500 } } },
        MuiTooltip: { styleOverrides: { tooltip: { background: color.ink, fontSize: '0.8125rem' } } },
        MuiSkeleton: { defaultProps: { animation: 'wave' } },
    },
});

export default theme;
