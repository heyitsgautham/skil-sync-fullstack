import React from 'react';
import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Dashboard from '../Dashboard';
import { admin, company, fakeBackend, fail, signIn, student } from '../../testUtils/backend';
import { renderAt } from '../../testUtils/render';

vi.mock('../../services/api');

const STATUS = { resumes: { total: 12, with_embeddings: 10 }, matches: { total: 40 } };

beforeEach(() => {
    localStorage.clear();
    vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
});

test('a student whose resume fails to load is told so, not asked to upload one', async () => {
    signIn(student);
    fakeBackend([
        ['get', '/resume/my-resumes', fail(500, 'Internal server error')],
        ['get', '/internship/applications/my-applications', []],
        ['get', '/internship/match', []],
    ]);
    renderAt(<Dashboard />, '/dashboard');

    expect(await screen.findByText(/^Could not load your resume/)).toBeInTheDocument();
    expect(screen.queryByText('Add your resume')).not.toBeInTheDocument();
    expect(screen.getByText('Nothing new right now.')).toBeInTheDocument();
});

test('a new student is asked to add a resume first', async () => {
    signIn(student);
    fakeBackend([
        ['get', '/resume/my-resumes', []],
        ['get', '/internship/applications/my-applications', []],
        ['get', '/internship/match', []],
    ]);
    renderAt(<Dashboard />, '/dashboard');

    expect(await screen.findByRole('link', { name: 'Upload resume' })).toHaveAttribute('href', '/resume-intelligence');
    expect(screen.getByText('Matches appear once you add a resume.')).toBeInTheDocument();
});

test('a company with nothing posted is sent to post its first internship', async () => {
    signIn(company);
    fakeBackend([['get', '/profile/job-email-stats', { jobs: [] }]]);
    renderAt(<Dashboard />, '/dashboard');

    expect(await screen.findByText('No internships yet')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Post an internship' })).toHaveAttribute('href', '/internships/create');
});

test('a company overview that fails to load says why and tries again', async () => {
    signIn(company);
    let attempts = 0;
    fakeBackend([
        [
            'get',
            '/profile/job-email-stats',
            () => {
                attempts += 1;
                return attempts === 1 ? fail(500, 'Database is down') : { jobs: [] };
            },
        ],
    ]);
    renderAt(<Dashboard />, '/dashboard');

    expect(await screen.findByText('Database is down')).toBeInTheDocument();
    userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('No internships yet')).toBeInTheDocument();
});

test('admins load the system status and can refresh matches', async () => {
    signIn(admin);
    const calls = fakeBackend([
        ['get', '/admin/system-status', STATUS],
        [
            'post',
            '/admin/recompute-embeddings',
            {
                resumes: { cached: 8, recomputed: 4 },
                internships: { cached: 2, recomputed: 1 },
                matches: { total: 30, successful: 30, failed: 0 },
            },
        ],
    ]);
    renderAt(<Dashboard />, '/dashboard');

    expect(await screen.findByText('2 of 12 resumes are not ready for matching')).toBeInTheDocument();

    userEvent.click(screen.getByRole('button', { name: 'Refresh matches' }));

    expect(await screen.findByText('Matches refreshed. 30 worked out.')).toBeInTheDocument();
    expect(screen.getByText(/Resumes: 8 reused, 4 read again.*Matches: 30 worked out/)).toBeInTheDocument();
    // The numbers above the tools are read again, so they match the result
    expect(calls.filter((c) => c.path === '/admin/system-status')).toHaveLength(2);
});

test('a failed refresh shows the reason the API gave', async () => {
    signIn(admin);
    fakeBackend([
        ['get', '/admin/system-status', STATUS],
        ['post', '/admin/recompute-embeddings', fail(500, 'Error recomputing embeddings')],
    ]);
    renderAt(<Dashboard />, '/dashboard');

    userEvent.click(screen.getByRole('button', { name: 'Refresh matches' }));

    expect(await screen.findByText('Error recomputing embeddings. Please try again.')).toBeInTheDocument();
});

test('clearing the matching data asks first, then reports what it deleted', async () => {
    signIn(admin);
    const calls = fakeBackend([
        ['get', '/admin/system-status', STATUS],
        ['post', '/admin/clear-chromadb', { resumes_cleared: 12, matches_cleared: 40 }],
    ]);
    renderAt(<Dashboard />, '/dashboard');

    userEvent.click(screen.getByRole('button', { name: 'Clear data' }));
    const dialog = await screen.findByRole('dialog');
    userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(calls.map((c) => c.path)).not.toContain('/admin/clear-chromadb');

    userEvent.click(screen.getByRole('button', { name: 'Clear data' }));
    userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Clear matching data' }));

    expect(await screen.findByText('Matching data cleared. 40 matches deleted.')).toBeInTheDocument();
});

test('reading every resume again with no resume files on disk says so', async () => {
    signIn(admin);
    fakeBackend([
        ['get', '/admin/system-status', STATUS],
        ['post', '/admin/reindex-all-students', fail(404, 'No resume files found in directory')],
    ]);
    renderAt(<Dashboard />, '/dashboard');

    userEvent.click(screen.getByRole('button', { name: 'Read again' }));
    userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Read every resume' }));

    expect(await screen.findByText('No resume files found in directory. Please try again.')).toBeInTheDocument();
});

test('reading every resume again starts, then refreshes the status 30 seconds later', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    signIn(admin);
    const calls = fakeBackend([
        ['get', '/admin/system-status', STATUS],
        ['post', '/admin/reindex-all-students', { total_files: 7 }],
    ]);
    renderAt(<Dashboard />, '/dashboard');

    userEvent.click(screen.getByRole('button', { name: 'Read again' }));
    userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Read every resume' }));
    expect(await screen.findByText(/^Reading 7 resumes/)).toBeInTheDocument();

    const before = calls.filter((c) => c.path === '/admin/system-status').length;
    await act(async () => {
        vi.advanceTimersByTime(30000);
    });

    expect(await screen.findByText(/still being read in the background/)).toBeInTheDocument();
    expect(calls.filter((c) => c.path === '/admin/system-status').length).toBe(before + 1);
});
