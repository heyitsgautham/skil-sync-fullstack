import { Box, Link as TextLink, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import CheckIcon from '@mui/icons-material/Check';
import { color } from '../theme';

// An illustration of the skills grid, not real people
const SKILLS = ['Python', 'React', 'SQL', 'Docker', 'Git'];
const SAMPLE = [
    ['92%', [1, 1, 1, 1, 1]],
    ['84%', [1, 0, 1, 1, 1]],
    ['76%', [1, 1, 1, 0, 1]],
    ['61%', [0, 1, 0, 1, 1]],
    ['48%', [1, 0, 0, 0, 1]],
];

const SampleGrid = () => (
    <Box
        aria-hidden
        sx={{
            display: 'grid',
            gridTemplateColumns: `64px repeat(${SKILLS.length}, minmax(0, 1fr))`,
            gap: '10px 8px',
            alignItems: 'center',
            maxWidth: 520,
        }}
    >
        <span />
        {SKILLS.map((skill) => (
            <Typography key={skill} sx={{ fontSize: '0.875rem', fontWeight: 600, textAlign: 'center' }}>
                {skill}
            </Typography>
        ))}
        {SAMPLE.map(([score, has]) => [
            <Typography key={score} sx={{ fontSize: '1.25rem', fontWeight: 700 }}>
                {score}
            </Typography>,
            ...has.map((yes, i) => (
                <Box
                    key={`${score}-${SKILLS[i]}`}
                    sx={{
                        height: 44,
                        borderRadius: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        ...(yes
                            ? { background: color.has, color: color.accentDark }
                            : { border: '1px dashed rgba(255, 255, 255, 0.38)' }),
                    }}
                >
                    {yes ? <CheckIcon sx={{ fontSize: 20 }} /> : null}
                </Box>
            )),
        ])}
    </Box>
);

/** The log in and sign up frame: the form on one side, what the product does on the other. */
const AuthFrame = ({ title, prompt, link, to, children }) => (
    <Box sx={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1.1fr' } }}>
        <Box
            component="main"
            sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                px: { xs: 2.5, sm: 6 },
                py: 6,
            }}
        >
            <Box sx={{ width: '100%', maxWidth: 380, mx: 'auto' }}>
                <Typography sx={{ fontWeight: 700, fontSize: '1.0625rem', color: color.accent, mb: 4 }}>
                    SkillSync
                </Typography>
                <Typography variant="h1" sx={{ mb: 2 }}>
                    {title}
                </Typography>
                {children}
                <Typography variant="body2" color="text.secondary" sx={{ mt: 3 }}>
                    {prompt}{' '}
                    <TextLink component={Link} to={to} sx={{ fontWeight: 600 }}>
                        {link}
                    </TextLink>
                </Typography>
            </Box>
        </Box>
        <Box
            component="aside"
            aria-label="What SkillSync does"
            sx={{
                display: { xs: 'none', md: 'flex' },
                flexDirection: 'column',
                justifyContent: 'center',
                gap: 5,
                background: color.accent,
                color: '#fff',
                px: { md: 6, lg: 9 },
            }}
        >
            <Typography
                component="p"
                sx={{
                    fontSize: '2rem',
                    fontWeight: 700,
                    lineHeight: 1.2,
                    letterSpacing: '-0.02em',
                    maxWidth: '18ch',
                    textWrap: 'balance',
                }}
            >
                See who has the skills an internship asks for.
            </Typography>
            <SampleGrid />
        </Box>
    </Box>
);

export default AuthFrame;
