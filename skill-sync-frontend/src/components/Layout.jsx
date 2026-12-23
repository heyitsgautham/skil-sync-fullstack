import { useEffect, useState } from 'react';
import {
    AppBar,
    Box,
    ButtonBase,
    Divider,
    Drawer,
    IconButton,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Menu,
    MenuItem,
    Toolbar,
    Tooltip,
    Typography,
    useMediaQuery,
    useTheme,
} from '@mui/material';
import {
    KeyboardDoubleArrowLeft as CollapseIcon,
    KeyboardDoubleArrowRight as ExpandIcon,
    Menu as MenuIcon,
    UnfoldMore as AccountIcon,
} from '@mui/icons-material';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import { color } from '../theme';
import { menuItemsFor, pageTitleFor } from './layout/navigation';

const WIDTH = 216;
const COLLAPSED_WIDTH = 64;

const Brand = ({ short }) => (
    <Typography
        component={Link}
        to="/dashboard"
        aria-label="SkillSync, overview"
        sx={{
            fontSize: '1.0625rem',
            fontWeight: 700,
            letterSpacing: '-0.01em',
            color: 'inherit',
            textDecoration: 'none',
        }}
    >
        {short ? 'S' : 'SkillSync'}
    </Typography>
);

const Layout = ({ children }) => {
    const theme = useTheme();
    const isPhone = useMediaQuery(theme.breakpoints.down('md'));
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [accountAnchor, setAccountAnchor] = useState(null);
    // Remembered, so the choice survives moving between pages
    const [collapsed, setCollapsed] = useState(() => localStorage.getItem('sidebarCollapsed') === 'true');
    const navigate = useNavigate();
    const { pathname } = useLocation();

    const user = authService.getCurrentUser();
    const role = user?.role?.toLowerCase();
    const menuItems = menuItemsFor(role);
    const title = pageTitleFor(pathname, menuItems);
    const short = collapsed && !isPhone;

    useEffect(() => {
        document.title = title === 'SkillSync' ? title : `${title} | SkillSync`;
    }, [title]);

    const toggleCollapsed = () => {
        localStorage.setItem('sidebarCollapsed', String(!collapsed));
        setCollapsed(!collapsed);
    };

    const handleLogout = () => {
        setAccountAnchor(null);
        authService.logout();
        navigate('/login');
    };

    const sidebar = (
        <Box
            component="nav"
            aria-label="Main"
            sx={{
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                width: isPhone ? 264 : short ? COLLAPSED_WIDTH : WIDTH,
                background: color.panel,
                px: 1.25,
                py: 2,
            }}
        >
            <Box sx={{ px: short ? 0 : 1.25, pb: 2, textAlign: short ? 'center' : 'left' }}>
                <Brand short={short} />
            </Box>
            <List disablePadding sx={{ display: 'grid', gap: 0.25 }}>
                {menuItems.map((item) => {
                    const current = pathname === item.path;
                    return (
                        <ListItem key={item.path} disablePadding>
                            <Tooltip title={short ? item.text : ''} placement="right">
                                <ListItemButton
                                    component={Link}
                                    to={item.path}
                                    aria-label={item.text}
                                    aria-current={current ? 'page' : undefined}
                                    onClick={() => setDrawerOpen(false)}
                                    sx={{
                                        borderRadius: 1,
                                        minHeight: 38,
                                        px: 1.25,
                                        py: 0.5,
                                        justifyContent: short ? 'center' : 'flex-start',
                                        color: color.muted,
                                        '&[aria-current="page"]': {
                                            background: color.panelActive,
                                            color: color.accentDark,
                                        },
                                    }}
                                >
                                    <ListItemIcon
                                        sx={{
                                            minWidth: short ? 0 : 30,
                                            color: 'inherit',
                                            '& svg': { fontSize: 19 },
                                        }}
                                    >
                                        {item.icon}
                                    </ListItemIcon>
                                    {!short && (
                                        <ListItemText
                                            primary={item.text}
                                            slotProps={{
                                                primary: {
                                                    sx: { fontSize: '0.875rem', fontWeight: current ? 650 : 500 },
                                                },
                                            }}
                                        />
                                    )}
                                </ListItemButton>
                            </Tooltip>
                        </ListItem>
                    );
                })}
            </List>
            <Box sx={{ mt: 'auto', display: 'grid', gap: 0.5 }}>
                {!isPhone && (
                    <IconButton
                        onClick={toggleCollapsed}
                        aria-label={collapsed ? 'Expand menu' : 'Collapse menu'}
                        size="small"
                        sx={{ justifySelf: short ? 'center' : 'end', color: color.muted }}
                    >
                        {collapsed ? <ExpandIcon fontSize="small" /> : <CollapseIcon fontSize="small" />}
                    </IconButton>
                )}
                <Divider />
                <ButtonBase
                    onClick={(event) => setAccountAnchor(event.currentTarget)}
                    aria-label="Account menu"
                    aria-haspopup="true"
                    aria-expanded={accountAnchor ? 'true' : undefined}
                    sx={{
                        mt: 0.5,
                        p: 1,
                        gap: 1,
                        borderRadius: 1,
                        justifyContent: short ? 'center' : 'space-between',
                        textAlign: 'left',
                        '&:hover': { background: color.panelActive },
                    }}
                >
                    {!short && (
                        <Box sx={{ minWidth: 0 }}>
                            <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
                                {user?.full_name || user?.email}
                            </Typography>
                            <Typography
                                noWrap
                                sx={{ fontSize: '0.8125rem', color: color.muted, textTransform: 'capitalize' }}
                            >
                                {role}
                            </Typography>
                        </Box>
                    )}
                    <AccountIcon sx={{ fontSize: 18, color: color.muted }} />
                </ButtonBase>
            </Box>
        </Box>
    );

    return (
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, minHeight: '100vh' }}>
            <Box
                component="a"
                href="#main"
                sx={{
                    position: 'fixed',
                    top: 8,
                    left: -9999,
                    zIndex: 1500,
                    px: 2,
                    py: 1,
                    background: '#fff',
                    '&:focus': { left: 8 },
                }}
            >
                Skip to content
            </Box>

            {isPhone ? (
                <>
                    <AppBar
                        position="sticky"
                        elevation={0}
                        sx={{ background: color.panel, color: color.ink, borderBottom: `1px solid ${color.line}` }}
                    >
                        <Toolbar variant="dense" sx={{ gap: 1, minHeight: 52 }}>
                            <IconButton edge="start" aria-label="Open menu" onClick={() => setDrawerOpen(true)}>
                                <MenuIcon />
                            </IconButton>
                            <Brand />
                        </Toolbar>
                    </AppBar>
                    <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)}>
                        {sidebar}
                    </Drawer>
                </>
            ) : (
                <Box sx={{ position: 'sticky', top: 0, height: '100vh', flexShrink: 0 }}>{sidebar}</Box>
            )}

            <Menu
                anchorEl={accountAnchor}
                open={Boolean(accountAnchor)}
                onClose={() => setAccountAnchor(null)}
                anchorOrigin={{ horizontal: 'left', vertical: 'top' }}
                transformOrigin={{ horizontal: 'left', vertical: 'bottom' }}
            >
                <Box component="li" role="none" sx={{ px: 2, py: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {user?.full_name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        {user?.email}
                    </Typography>
                </Box>
                <Divider component="li" role="none" />
                <MenuItem onClick={handleLogout}>Log out</MenuItem>
            </Menu>

            {/* minWidth 0 lets the page shrink below its widest child, so phones don't scroll sideways */}
            <Box
                component="main"
                id="main"
                tabIndex={-1}
                sx={{
                    flex: 1,
                    minWidth: 0,
                    px: { xs: 2, sm: 3, lg: 4.5 },
                    pt: { xs: 2.5, md: 3.5 },
                    pb: 8,
                    outline: 'none',
                }}
            >
                {children}
            </Box>
        </Box>
    );
};

export default Layout;
