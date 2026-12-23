import { screen } from '@testing-library/react';
import Analytics from '../Analytics';
import { admin, fakeBackend, fail, signIn } from '../../testUtils/backend';
import { renderAt } from '../../testUtils/render';

vi.mock('../../services/api');

const COUNTS = {
    total_users: 57,
    total_students: 53,
    total_companies: 3,
    total_admins: 1,
    total_internships: 9,
    active_internships: 8,
    total_resumes: 53,
};

beforeEach(() => {
    localStorage.clear();
    signIn(admin);
});

test('shows the system counts and the real average match score', async () => {
    fakeBackend([['get', '/auth/analytics', { ...COUNTS, average_match_score: 62.4 }]]);
    renderAt(<Analytics />, '/admin/analytics');

    expect(await screen.findByText('62.4%')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Accounts, 57' })).toBeInTheDocument();
    expect(screen.getByRole('meter', { name: 'Open internships' })).toHaveAttribute('aria-valuenow', '8');
    expect(screen.getByRole('meter', { name: 'Open internships' })).toHaveAttribute('aria-valuemax', '9');
    expect(screen.getByRole('meter', { name: 'Resumes uploaded' })).toHaveAttribute('aria-valuenow', '53');
    expect(screen.queryByText('85%')).not.toBeInTheDocument();
});

test('says so when no matches exist yet instead of showing a number', async () => {
    fakeBackend([['get', '/auth/analytics', { ...COUNTS, average_match_score: null }]]);
    renderAt(<Analytics />, '/admin/analytics');

    expect(await screen.findByText('No matches have been worked out.')).toBeInTheDocument();
    expect(screen.getByText('None yet')).toBeInTheDocument();
});

test('shows the server error when analytics fail to load', async () => {
    fakeBackend([['get', '/auth/analytics', fail(403, 'Only administrators can access analytics')]]);
    renderAt(<Analytics />, '/admin/analytics');

    expect(await screen.findByText('Only administrators can access analytics')).toBeInTheDocument();
});
