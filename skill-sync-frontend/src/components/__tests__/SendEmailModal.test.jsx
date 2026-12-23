import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import SendEmailModal from '../SendEmailModal';
import { company, fakeBackend, fail, signIn } from '../../testUtils/backend';

vi.mock('../../services/api');

const CANDIDATES = [
    { candidate_id: 5, student_id: 5, candidate_name: 'Asha Raman', match_score: 88.25 },
    { candidate_id: 9, student_id: 9, candidate_name: 'Ravi Kumar' },
];

const renderModal = (props = {}) =>
    render(
        <SendEmailModal
            open
            onClose={vi.fn()}
            selectedCandidates={CANDIDATES}
            internshipTitle="Data Intern"
            internshipId={7}
            onSendComplete={vi.fn()}
            {...props}
        />,
    );

beforeEach(() => {
    localStorage.clear();
    signIn(company);
});

test('lists the recipients and prefills a subject naming the internship', () => {
    fakeBackend([]);
    renderModal();

    expect(screen.getByRole('dialog', { name: 'Email 2 candidates' })).toBeInTheDocument();
    const [asha, ravi] = within(screen.getByRole('list', { name: 'Recipients' })).getAllByRole('listitem');
    expect(asha).toHaveTextContent('Asha Raman88% match');
    expect(ravi).toHaveTextContent(/^Ravi Kumar$/);
    expect(screen.getByLabelText(/Subject/)).toHaveValue('Congratulations! Next Round - Data Intern');
});

test('sends the edited subject and message to the selected students', async () => {
    const calls = fakeBackend([
        ['post', '/candidate-emails/send-to-candidates', { emails_sent: 2, failed_emails: 0, message: 'ok' }],
    ]);
    const onSendComplete = vi.fn();
    renderModal({ onSendComplete });

    userEvent.clear(screen.getByLabelText(/Subject/));
    userEvent.paste(screen.getByLabelText(/Subject/), 'Interview invite');
    userEvent.click(screen.getByRole('button', { name: 'Send to 2 candidates' }));

    expect(await screen.findByText('Sent 2.')).toBeInTheDocument();
    const body = calls[0].body;
    expect(body.internship_id).toBe(7);
    expect(body.candidate_ids).toEqual([5, 9]);
    expect(body.subject).toBe('Interview invite');
    expect(body.message).toMatch(/selected for the next round/);
    expect(screen.queryByRole('button', { name: /Send to/ })).not.toBeInTheDocument();

    expect(onSendComplete).toHaveBeenCalledTimes(1);
});

test('a partial failure names who was missed and keeps them for another try', async () => {
    fakeBackend([
        [
            'post',
            '/candidate-emails/send-to-candidates',
            {
                emails_sent: 1,
                failed_emails: 1,
                details: [
                    { candidate_id: 5, status: 'sent' },
                    { candidate_id: 9, status: 'failed' },
                ],
            },
        ],
    ]);
    const onSendComplete = vi.fn();
    renderModal({ onSendComplete });

    userEvent.click(screen.getByRole('button', { name: 'Send to 2 candidates' }));

    expect(await screen.findByText(/^Sent 1\. 1 did not go through: Ravi Kumar\./)).toBeInTheDocument();
    expect(onSendComplete).toHaveBeenCalledWith([5]);
});

test('when no email goes through, the draft and the recipients stay for another try', async () => {
    fakeBackend([
        ['post', '/candidate-emails/send-to-candidates', { success: false, emails_sent: 0, failed_emails: 2 }],
    ]);
    const onSendComplete = vi.fn();
    renderModal({ onSendComplete });

    userEvent.click(screen.getByRole('button', { name: 'Send to 2 candidates' }));

    expect(await screen.findByText(/^None of the emails went through/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send to 2 candidates' })).toBeEnabled();
    expect(onSendComplete).not.toHaveBeenCalled();
});

test('shows the server error and lets the company try again', async () => {
    fakeBackend([['post', '/candidate-emails/send-to-candidates', fail(500, 'Failed to send emails')]]);
    renderModal();

    userEvent.click(screen.getByRole('button', { name: 'Send to 2 candidates' }));

    expect(await screen.findByText('Failed to send emails')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send to 2 candidates' })).toBeEnabled();
});

test('cannot send an empty subject', () => {
    fakeBackend([]);
    renderModal();

    userEvent.clear(screen.getByLabelText(/Subject/));

    expect(screen.getByRole('button', { name: 'Send to 2 candidates' })).toBeDisabled();
});

test('closing restores the default text for the next time', () => {
    fakeBackend([]);
    const onClose = vi.fn();
    const { rerender } = renderModal({ onClose });

    userEvent.clear(screen.getByLabelText(/Subject/));
    userEvent.paste(screen.getByLabelText(/Subject/), 'Something else');
    userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    rerender(
        <SendEmailModal
            open
            onClose={onClose}
            selectedCandidates={CANDIDATES}
            internshipTitle="Data Intern"
            internshipId={7}
        />,
    );

    expect(onClose).toHaveBeenCalled();
    expect(screen.getByLabelText(/Subject/)).toHaveValue('Congratulations! Next Round - Data Intern');
});
