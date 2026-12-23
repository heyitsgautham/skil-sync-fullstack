import React from 'react';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Layout from '../Layout';
import { admin, company, signIn, student } from '../../testUtils/backend';
import { renderAt } from '../../testUtils/render';

beforeEach(() => localStorage.clear());

test('the main area can shrink below its widest child, so phones do not scroll sideways', () => {
    signIn(student);
    renderAt(
        <Layout>
            <p>Page body</p>
        </Layout>,
        '/dashboard',
    );

    expect(screen.getByRole('main')).toHaveStyle({ minWidth: '0' });
});

const renderLayout = (path = '/dashboard') =>
    renderAt(
        <Layout>
            <p>Page body</p>
        </Layout>,
        path,
    );

const sidebarItems = () =>
    within(screen.getByRole('navigation'))
        .getAllByRole('listitem')
        .map((item) => item.textContent);

test.each([
    {
        user: student,
        items: ['Overview', 'Resume', 'Recommended', 'All internships', 'Applications', 'Profile'],
    },
    { user: company, items: ['Overview', 'Internships', 'Candidates', 'Company profile'] },
    { user: admin, items: ['Overview', 'All internships', 'Users', 'Analytics', 'Profile'] },
])("the $user.role menu lists only that role's pages", ({ user, items }) => {
    signIn(user);
    renderLayout();

    expect(sidebarItems()).toEqual(items);
});

test('the browser tab and the menu name the current page', () => {
    signIn(company);
    const { unmount } = renderLayout('/intelligent-ranking');
    expect(document.title).toBe('Candidates | SkillSync');
    expect(screen.getByRole('link', { current: 'page' })).toHaveAccessibleName('Candidates');
    unmount();

    const { unmount: unmountCreate } = renderLayout('/internships/create');
    expect(document.title).toBe('Post an internship | SkillSync');
    unmountCreate();

    renderLayout('/somewhere-else');
    expect(document.title).toBe('SkillSync');
});

test('choosing a menu item navigates to its page', () => {
    signIn(admin);
    renderLayout();

    userEvent.click(within(screen.getByRole('navigation')).getByRole('link', { name: 'Analytics' }));

    expect(screen.getByTestId('navigated-away')).toBeInTheDocument();
});

test('the account menu shows who is signed in and logs them out', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    signIn(student);
    renderLayout();

    userEvent.click(screen.getByRole('button', { name: 'Account menu' }));
    const menu = await screen.findByRole('menu');
    expect(within(menu).getByText('asha@example.com')).toBeInTheDocument();

    userEvent.click(within(menu).getByRole('menuitem', { name: 'Log out' }));

    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
    vi.restoreAllMocks();
});

test('the sidebar collapses to icons and remembers it', () => {
    signIn(student);
    const { unmount } = renderLayout();
    expect(localStorage.getItem('sidebarCollapsed')).toBeNull();

    userEvent.click(screen.getByRole('button', { name: 'Collapse menu' }));
    expect(localStorage.getItem('sidebarCollapsed')).toBe('true');
    unmount();

    // A new page starts collapsed, and its links keep their names, and it expands again
    renderLayout();
    expect(screen.getByRole('link', { name: 'Resume' })).toHaveTextContent('');
    userEvent.click(screen.getByRole('button', { name: 'Expand menu' }));
    expect(localStorage.getItem('sidebarCollapsed')).toBe('false');
});

test('on a phone the menu opens from the top bar', async () => {
    vi.stubGlobal('matchMedia', (query) => ({
        matches: query.includes('max-width'),
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
    }));
    signIn(company);
    renderLayout();
    expect(screen.queryByRole('link', { name: 'Candidates' })).not.toBeInTheDocument();

    userEvent.click(within(screen.getByRole('banner')).getByRole('button', { name: 'Open menu' }));

    expect(await screen.findByRole('link', { name: 'Candidates' })).toHaveAttribute('href', '/intelligent-ranking');
    vi.unstubAllGlobals();
});
