import {
    AssignmentOutlined as ApplicationsIcon,
    BarChartOutlined as AnalyticsIcon,
    DescriptionOutlined as ResumeIcon,
    GridOnOutlined as CandidatesIcon,
    GroupOutlined as UsersIcon,
    HomeOutlined as OverviewIcon,
    PersonOutline as ProfileIcon,
    ThumbUpAltOutlined as RecommendedIcon,
    WorkOutline as InternshipsIcon,
} from '@mui/icons-material';

// What the signed-in shell shows for each role: its sidebar entries and the page title.
const MENU_ITEMS = [
    { text: 'Overview', icon: <OverviewIcon />, path: '/dashboard', roles: ['student', 'company', 'admin'] },
    { text: 'Resume', icon: <ResumeIcon />, path: '/resume-intelligence', roles: ['student'] },
    { text: 'Recommended', icon: <RecommendedIcon />, path: '/recommendations', roles: ['student'] },
    { text: 'All internships', icon: <InternshipsIcon />, path: '/internships', roles: ['student', 'admin'] },
    { text: 'Applications', icon: <ApplicationsIcon />, path: '/applications', roles: ['student'] },
    { text: 'Internships', icon: <InternshipsIcon />, path: '/internships', roles: ['company'] },
    { text: 'Candidates', icon: <CandidatesIcon />, path: '/intelligent-ranking', roles: ['company'] },
    { text: 'Users', icon: <UsersIcon />, path: '/admin/users', roles: ['admin'] },
    { text: 'Analytics', icon: <AnalyticsIcon />, path: '/admin/analytics', roles: ['admin'] },
    { text: 'Profile', icon: <ProfileIcon />, path: '/student/profile', roles: ['student'] },
    { text: 'Company profile', icon: <ProfileIcon />, path: '/company/profile', roles: ['company'] },
    { text: 'Profile', icon: <ProfileIcon />, path: '/admin/profile', roles: ['admin'] },
];

// Titles for signed-in pages that have no sidebar entry of their own
const PAGE_TITLES = {
    '/internships/create': 'Post an internship',
};

/** The sidebar entries a role sees, in menu order. */
export const menuItemsFor = (role) => MENU_ITEMS.filter((item) => item.roles.includes(role));

/** The title for a path: its menu entry, a page outside the menu, or SkillSync. */
export const pageTitleFor = (pathname, menuItems) =>
    menuItems.find((item) => item.path === pathname)?.text || PAGE_TITLES[pathname] || 'SkillSync';
