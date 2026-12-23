import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CompanyProfile from '../company/CompanyProfile';
import { company, fakeBackend, fail, signIn } from '../../testUtils/backend';
import { renderAt } from '../../testUtils/render';

vi.mock('../../services/api');

const PROFILE = {
    id: 21,
    email: 'hr@acme.test',
    full_name: 'Acme Labs',
    hr_contact_name: 'Priya',
    mailing_email: null,
    phone: '98765 43210',
    phone_visible: true,
    role: 'company',
};

const STATS = {
    jobs: [
        {
            internship_id: 7,
            internship_title: 'Data Intern',
            total_applicants: 10,
            great_matches: 3,
            good_matches: 5,
            bad_matches: 2,
            tailored_resume_count: 1,
        },
    ],
};

beforeEach(() => {
    localStorage.clear();
    signIn(company);
});

const field = (label) => screen.getByLabelText(label);

const pickJob = async () => {
    userEvent.click(screen.getByRole('combobox', { name: 'Internship' }));
    userEvent.click(await screen.findByRole('option', { name: /Data Intern/ }));
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
};

test('shows the saved profile read-only, with the login email as the default mailing email', async () => {
    fakeBackend([
        ['get', '/profile/me', PROFILE],
        ['get', '/profile/job-email-stats', STATS],
    ]);
    renderAt(<CompanyProfile />, '/company/profile');

    expect(await screen.findByDisplayValue('Acme Labs')).toBeDisabled();
    expect(field('Contact person')).toHaveValue('Priya');
    expect(field('Email for reports')).toHaveValue('hr@acme.test');
    expect(field('Phone')).toHaveValue('98765 43210');
});

test('editing and saving sends the form as a profile update', async () => {
    const calls = fakeBackend([
        ['get', '/profile/me', PROFILE],
        ['get', '/profile/job-email-stats', STATS],
        ['put', '/profile/me', ({ body }) => ({ ...PROFILE, ...body })],
    ]);
    renderAt(<CompanyProfile />, '/company/profile');

    userEvent.click(await screen.findByRole('button', { name: 'Edit' }));
    userEvent.clear(field('Contact person'));
    userEvent.paste(field('Contact person'), 'Ravi');
    userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Profile saved')).toBeInTheDocument();
    const update = calls.find((c) => c.method === 'put');
    expect(update.body).toEqual({
        full_name: 'Acme Labs',
        hr_contact_name: 'Ravi',
        email: 'hr@acme.test',
        mailing_email: 'hr@acme.test',
        phone: '98765 43210',
        phone_visible: true,
    });
    expect(field('Contact person')).toBeDisabled();
});

test('a new company name shows in the sidebar right after saving', async () => {
    fakeBackend([
        ['get', '/profile/me', PROFILE],
        ['get', '/profile/job-email-stats', STATS],
        ['put', '/profile/me', ({ body }) => ({ ...PROFILE, ...body, full_name: body.full_name })],
    ]);
    renderAt(<CompanyProfile />, '/company/profile');

    userEvent.click(await screen.findByRole('button', { name: 'Edit' }));
    userEvent.clear(screen.getByLabelText('Company name'));
    userEvent.paste(screen.getByLabelText('Company name'), 'Acme Robotics');
    userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Profile saved')).toBeInTheDocument();
    expect(screen.queryByText('Acme Labs')).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('user')).full_name).toBe('Acme Robotics');
});

test('a failed save keeps the form open and reports the error', async () => {
    fakeBackend([
        ['get', '/profile/me', PROFILE],
        ['get', '/profile/job-email-stats', STATS],
        ['put', '/profile/me', fail(422, 'value is not a valid email address')],
    ]);
    renderAt(<CompanyProfile />, '/company/profile');

    userEvent.click(await screen.findByRole('button', { name: 'Edit' }));
    userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('value is not a valid email address')).toBeInTheDocument();
    expect(field('Contact person')).toBeEnabled();
});

test('sends the report email for the chosen job with only the ticked match buckets', async () => {
    const calls = fakeBackend([
        ['get', '/profile/me', PROFILE],
        ['get', '/profile/job-email-stats', STATS],
        ['post', '/profile/send-job-email/7', { total_applicants: 8 }],
    ]);
    renderAt(<CompanyProfile />, '/company/profile');
    await screen.findByDisplayValue('Acme Labs');

    await pickJob();
    expect(screen.getByRole('checkbox', { name: 'Strong matches, 80% and up, 3' })).toBeChecked();
    userEvent.click(screen.getByRole('checkbox', { name: /^Everyone else/ }));
    userEvent.click(screen.getByRole('button', { name: 'Send report on 8' }));

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(/^8 candidates for Data Intern.*to hr@acme\.test/)).toBeInTheDocument();
    userEvent.click(within(dialog).getByRole('button', { name: /^Send report/ }));

    expect(await screen.findByText('Report sent with 8 candidates')).toBeInTheDocument();
    const send = calls.find((c) => c.method === 'post');
    expect(send.url).toMatch(/\/profile\/send-job-email\/7\?filters=great&filters=good$/);
    // The form resets to no job, so the send button waits for the next choice.
    await waitFor(() => expect(screen.getByRole('button', { name: /^Send report/ })).toBeDisabled());
});

test('a refused report email says why, such as no candidates in the chosen buckets', async () => {
    fakeBackend([
        ['get', '/profile/me', PROFILE],
        ['get', '/profile/job-email-stats', STATS],
        [
            'post',
            '/profile/send-job-email/7',
            fail(404, 'No candidates found matching the selected filters: great, good, other'),
        ],
    ]);
    renderAt(<CompanyProfile />, '/company/profile');
    await screen.findByDisplayValue('Acme Labs');

    await pickJob();
    userEvent.click(screen.getByRole('button', { name: /^Send report/ }));
    userEvent.click(within(await screen.findByRole('dialog')).getByRole('button', { name: /^Send report/ }));

    expect(
        await screen.findByText('No candidates found matching the selected filters: great, good, other'),
    ).toBeInTheDocument();
});

test('the send button stays disabled until a job is chosen', async () => {
    fakeBackend([
        ['get', '/profile/me', PROFILE],
        ['get', '/profile/job-email-stats', STATS],
    ]);
    renderAt(<CompanyProfile />, '/company/profile');
    await screen.findByDisplayValue('Acme Labs');

    await waitFor(() => expect(screen.getByRole('button', { name: /^Send report/ })).toBeDisabled());
    await pickJob();
    expect(screen.getByRole('button', { name: /^Send report/ })).toBeEnabled();
});
