import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import StudentProfile from '../student/StudentProfile';
import { fakeBackend, fail, signIn, student } from '../../testUtils/backend';
import { renderAt } from '../../testUtils/render';

vi.mock('../../services/api');

const PROFILE = {
    id: 11,
    email: 'asha@example.com',
    full_name: 'Asha Raman',
    phone: '98765 43210',
    linkedin_url: 'https://linkedin.com/in/asha',
    github_url: null,
    role: 'student',
};

beforeEach(() => {
    localStorage.clear();
    signIn(student);
});

const field = (label) => screen.getByLabelText(label);

test('shows the profile read-only with the email locked', async () => {
    fakeBackend([['get', '/profile/me', PROFILE]]);
    renderAt(<StudentProfile />, '/student/profile');

    expect(await screen.findByDisplayValue('98765 43210')).toBeDisabled();
    expect(field('LinkedIn')).toHaveValue('https://linkedin.com/in/asha');
    expect(field('GitHub')).toHaveValue('');
    expect(field('Email')).toBeDisabled();

    userEvent.click(screen.getByRole('button', { name: 'Edit' }));
    expect(field('Phone')).toBeEnabled();
    expect(field('Email')).toBeDisabled();
});

test('saves the four editable fields and updates the name in the sidebar', async () => {
    const calls = fakeBackend([
        ['get', '/profile/me', PROFILE],
        ['put', '/profile/me', ({ body }) => ({ ...PROFILE, ...body })],
    ]);
    renderAt(<StudentProfile />, '/student/profile');

    userEvent.click(await screen.findByRole('button', { name: 'Edit' }));
    userEvent.clear(field('Full name'));
    userEvent.paste(field('Full name'), 'Asha R');
    userEvent.paste(field('GitHub'), 'https://github.com/asha');
    userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Profile saved')).toBeInTheDocument();
    expect(calls.find((c) => c.method === 'put').body).toEqual({
        full_name: 'Asha R',
        phone: '98765 43210',
        linkedin_url: 'https://linkedin.com/in/asha',
        github_url: 'https://github.com/asha',
    });
    expect(within(screen.getByRole('button', { name: 'Account menu' })).getByText('Asha R')).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('user')).full_name).toBe('Asha R');
});

test('cancel puts back the saved values without calling the API', async () => {
    const calls = fakeBackend([['get', '/profile/me', PROFILE]]);
    renderAt(<StudentProfile />, '/student/profile');

    userEvent.click(await screen.findByRole('button', { name: 'Edit' }));
    userEvent.clear(field('Phone'));
    userEvent.paste(field('Phone'), '000');
    userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(field('Phone')).toHaveValue('98765 43210');
    expect(field('Phone')).toBeDisabled();
    expect(calls.filter((c) => c.method === 'put')).toHaveLength(0);
});

test('a failed load reports the error', async () => {
    fakeBackend([['get', '/profile/me', fail(500, 'Internal server error')]]);
    renderAt(<StudentProfile />, '/student/profile');

    expect(await screen.findByText('Failed to fetch profile')).toBeInTheDocument();
});

test('a rejected save shows the reason the API gave and stays in edit mode', async () => {
    const invalid = {
        __error: true,
        status: 422,
        data: {
            detail: [
                {
                    loc: ['body', 'github_url'],
                    msg: 'Value error, GitHub URL cannot contain spaces',
                },
            ],
        },
    };
    fakeBackend([
        ['get', '/profile/me', PROFILE],
        ['put', '/profile/me', invalid],
    ]);
    renderAt(<StudentProfile />, '/student/profile');

    userEvent.click(await screen.findByRole('button', { name: 'Edit' }));
    userEvent.paste(field('GitHub'), 'not a url');
    userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('GitHub URL cannot contain spaces')).toBeInTheDocument();
    expect(field('GitHub')).toBeEnabled();
});
