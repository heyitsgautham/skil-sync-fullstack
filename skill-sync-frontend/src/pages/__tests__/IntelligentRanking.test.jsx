import React from 'react';
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import IntelligentRanking from '../IntelligentRanking';
import { company, fakeBackend, fail, signIn, withHeaders } from '../../testUtils/backend';
import { renderAt, stubScreen } from '../../testUtils/render';

vi.mock('../../services/api');
vi.mock('react-hot-toast', () => {
    const toast = vi.fn();
    toast.success = vi.fn();
    toast.error = vi.fn();
    toast.loading = vi.fn();
    toast.dismiss = vi.fn();
    return { __esModule: true, default: toast, Toaster: () => null };
});

const POSTS = [
    { id: 1, title: 'Backend Intern', company_name: 'Acme Labs' },
    { id: 2, title: 'Frontend Intern', company_name: 'Acme Labs' },
];

const candidate = (n, overrides = {}) => ({
    candidate_id: n,
    candidate_name: `Candidate Name ${n}`,
    student_id: n,
    student_name: `Candidate Name ${n}`,
    match_score: 95 - n * 5,
    component_scores: { semantic_similarity: 80, skills_match: 90, experience_match: 70 },
    match_details: {
        matched_required_skills: ['Python'],
        missing_required_skills: ['Docker'],
        matched_preferred_skills: [],
        missing_preferred_skills: [],
    },
    scoring_breakdown: { has_tailored: false },
    explanation: `Explanation for ${n}`,
    is_flagged: false,
    ...overrides,
});

const ranking = (candidates, extra = {}) => ({
    ranked_candidates: candidates,
    total_candidates: candidates.length,
    filters_applied: [],
    anonymization_enabled: false,
    ...extra,
});

beforeEach(() => {
    localStorage.clear();
    signIn(company);
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => vi.restoreAllMocks());

async function rankFor(title) {
    const select = await screen.findByRole('combobox', { name: 'Internship' });
    await waitFor(() => expect(select).not.toHaveAttribute('aria-disabled', 'true'));
    userEvent.click(select);
    userEvent.click(await screen.findByRole('option', { name: new RegExp(title) }));
}

test('ranks the chosen internship and shows each candidate', async () => {
    const calls = fakeBackend([
        ['get', '/internship/my-posts', POSTS],
        [
            'post',
            '/filter/rank-candidates/1',
            ranking([candidate(1), candidate(2, { is_flagged: true, flag_reason_text: 'Same Mobile number' })]),
        ],
    ]);
    renderAt(<IntelligentRanking />, '/intelligent-ranking');

    await rankFor('Backend Intern');

    expect(await screen.findByText('Candidate Name 1')).toBeInTheDocument();
    expect(screen.getByText('Candidate Name 2')).toBeInTheDocument();
    expect(within(screen.getByRole('row', { name: /Candidate Name 1/ })).getByText('90%')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Same mobile number' })).toBeInTheDocument();
    const rankCall = calls.find((c) => c.path.startsWith('/filter/rank-candidates'));
    // The API stops at 50 by default, which would hide people the overview counted
    expect(rankCall.url).toContain('limit=10000');
});

test('anonymized companies see numbered candidates instead of names', async () => {
    fakeBackend([
        ['get', '/internship/my-posts', POSTS],
        ['post', '/filter/rank-candidates/1', ranking([candidate(1)], { anonymization_enabled: true })],
    ]);
    renderAt(<IntelligentRanking />, '/intelligent-ranking');

    await rankFor('Backend Intern');

    expect(await screen.findByText('Candidate 1')).toBeInTheDocument();
    expect(screen.queryByText('Candidate Name 1')).not.toBeInTheDocument();
});

test('pages through a long ranking', async () => {
    const many = Array.from({ length: 27 }, (_, i) => candidate(i + 1, { match_score: 90 - i }));
    fakeBackend([
        ['get', '/internship/my-posts', POSTS],
        ['post', '/filter/rank-candidates/1', ranking(many)],
    ]);
    renderAt(<IntelligentRanking />, '/intelligent-ranking');

    await rankFor('Backend Intern');
    expect(await screen.findByText('Candidate Name 25')).toBeInTheDocument();
    expect(screen.queryByText('Candidate Name 26')).not.toBeInTheDocument();
    expect(screen.getByText('1 to 25 of 27')).toBeInTheDocument();

    userEvent.click(screen.getByRole('button', { name: 'Go to page 2' }));

    expect(await screen.findByText('Candidate Name 26')).toBeInTheDocument();
    expect(screen.queryByText('Candidate Name 1')).not.toBeInTheDocument();

    userEvent.click(screen.getByRole('combobox', { name: 'Per page' }));
    userEvent.click(within(screen.getByRole('listbox')).getByRole('option', { name: '50' }));

    expect(await screen.findByText('Candidate Name 1')).toBeInTheDocument();
    expect(screen.getByText('Candidate Name 27')).toBeInTheDocument();
});

test('an empty ranking explains why, until another internship is chosen', async () => {
    const reason = 'No matches have been worked out for this internship yet.';
    fakeBackend([
        ['get', '/internship/my-posts', POSTS],
        [
            'post',
            '/filter/rank-candidates/1',
            ranking([], { message: 'No pre-computed matches found. Run batch computation first.' }),
        ],
        ['post', '/filter/rank-candidates/2', ranking([candidate(3)])],
    ]);
    renderAt(<IntelligentRanking />, '/intelligent-ranking');

    await rankFor('Backend Intern');

    expect(await screen.findByText(reason)).toBeInTheDocument();
    expect(screen.getByText('No candidates to show')).toBeInTheDocument();

    await rankFor('Frontend Intern');

    expect(await screen.findByText('Candidate Name 3')).toBeInTheDocument();
    expect(screen.queryByText(reason)).not.toBeInTheDocument();
});

test('a failed ranking shows the server error and can be tried again', async () => {
    const calls = fakeBackend([
        ['get', '/internship/my-posts', POSTS],
        ['post', '/filter/rank-candidates/1', fail(403, 'Not authorized to view this internship')],
    ]);
    renderAt(<IntelligentRanking />, '/intelligent-ranking');

    await rankFor('Backend Intern');

    expect(await screen.findByText('Not authorized to view this internship')).toBeInTheDocument();
    userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    await waitFor(() => expect(calls.filter((c) => c.method === 'post')).toHaveLength(2));
});

test('nothing is ranked until an internship is chosen', async () => {
    const calls = fakeBackend([['get', '/internship/my-posts', POSTS]]);
    renderAt(<IntelligentRanking />, '/intelligent-ranking');

    expect(await screen.findByText('Pick an internship to see its candidates')).toBeInTheDocument();
    expect(calls.filter((c) => c.method === 'post')).toEqual([]);
});

test("switching internships quickly never shows the first one's candidates under the second", async () => {
    let finishFirst;
    fakeBackend([
        ['get', '/internship/my-posts', POSTS],
        ['post', '/filter/rank-candidates/1', () => new Promise((resolve) => (finishFirst = resolve))],
        ['post', '/filter/rank-candidates/2', ranking([candidate(2)])],
    ]);
    renderAt(<IntelligentRanking />, '/intelligent-ranking');
    await rankFor('Backend Intern');
    await rankFor('Frontend Intern');
    expect(await screen.findByText('Candidate Name 2')).toBeInTheDocument();

    await act(async () => finishFirst(ranking([candidate(1)])));

    expect(screen.getByText('Candidate Name 2')).toBeInTheDocument();
    expect(screen.queryByText('Candidate Name 1')).not.toBeInTheDocument();
});

test('on a phone candidates are a list, not a grid wider than the screen', async () => {
    stubScreen('phone');
    fakeBackend([
        ['get', '/internship/my-posts', POSTS],
        ['post', '/filter/rank-candidates/1', ranking([candidate(1)])],
    ]);
    renderAt(<IntelligentRanking />, '/intelligent-ranking');
    await rankFor('Backend Intern');

    expect(await screen.findByText('1 of 2 skills')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    vi.unstubAllGlobals();
});

test('exports the ranking as CSV, with the filters that are on', async () => {
    window.URL.createObjectURL = vi.fn(() => 'blob:export');
    window.URL.revokeObjectURL = vi.fn();
    const calls = fakeBackend([
        ['get', '/internship/my-posts', POSTS],
        ['post', '/filter/rank-candidates/1', ranking([candidate(1)])],
        ['get', '/filter/export-candidates/1', 'a,b\n'],
    ]);
    renderAt(<IntelligentRanking />, '/intelligent-ranking');
    await rankFor('Backend Intern');
    await screen.findByText('Candidate Name 1');

    userEvent.click(screen.getByRole('button', { name: 'Filters' }));
    fireEvent.change(screen.getByRole('slider', { name: 'Lowest match' }), { target: { value: 60 } });
    userEvent.click(screen.getByRole('button', { name: 'Apply filters' }));
    await screen.findByText('Match ≥ 60%');
    await screen.findByText('Candidate Name 1');

    userEvent.click(screen.getByRole('button', { name: 'Export' }));
    userEvent.click(await screen.findByRole('menuitem', { name: /CSV/ }));

    await waitFor(() => expect(toast.success).toHaveBeenCalledWith('Exported to CSV'));
    expect(calls.find((c) => c.path.startsWith('/filter/export')).params).toMatchObject({
        format: 'csv',
        export_type: 'filtered',
        only_applicants: false,
        min_score: 60,
    });
});

test('opens a candidate resume stored in S3', async () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    fakeBackend([
        ['get', '/internship/my-posts', POSTS],
        ['get', '/recommendations/resume/1', { storage_type: 's3', url: 'https://bucket/cv.pdf', anonymized: false }],
        ['post', '/filter/rank-candidates/1', ranking([candidate(1)])],
    ]);
    renderAt(<IntelligentRanking />, '/intelligent-ranking');
    await rankFor('Backend Intern');
    await screen.findByText('Candidate Name 1');

    userEvent.click(screen.getByRole('button', { name: 'Candidate Name 1' }));
    userEvent.click(await screen.findByRole('button', { name: 'View resume' }));

    await waitFor(() => expect(open).toHaveBeenCalledWith('https://bucket/cv.pdf', '_blank'));
});

test('opens a resume served by the API with the type the server sent', async () => {
    const open = vi.spyOn(window, 'open').mockImplementation(() => null);
    window.URL.createObjectURL = vi.fn(() => 'blob:resume');
    window.URL.revokeObjectURL = vi.fn();
    fakeBackend([
        ['get', '/internship/my-posts', POSTS],
        [
            'get',
            '/recommendations/resume/1',
            {
                storage_type: 'api',
                url: 'http://localhost:8000/api/resumes/5/view?token=t',
                anonymized: false,
            },
        ],
        ['get', '/resumes/5/view', withHeaders('Plain text resume', { 'content-type': 'text/plain; charset=utf-8' })],
        ['post', '/filter/rank-candidates/1', ranking([candidate(1)])],
    ]);
    renderAt(<IntelligentRanking />, '/intelligent-ranking');
    await rankFor('Backend Intern');
    await screen.findByText('Candidate Name 1');

    userEvent.click(screen.getByRole('button', { name: 'Candidate Name 1' }));
    userEvent.click(await screen.findByRole('button', { name: 'View resume' }));

    await waitFor(() => expect(open).toHaveBeenCalledWith('blob:resume', '_blank'));
    const [blob] = window.URL.createObjectURL.mock.calls[0];
    expect(blob.type).toBe('text/plain; charset=utf-8');
});

test('choosing candidates turns on the email button, and select all takes everyone', async () => {
    fakeBackend([
        ['get', '/internship/my-posts', POSTS],
        ['post', '/filter/rank-candidates/1', ranking([candidate(1), candidate(2)])],
    ]);
    renderAt(<IntelligentRanking />, '/intelligent-ranking');
    await rankFor('Backend Intern');
    await screen.findByText('Candidate Name 1');
    expect(screen.getByRole('button', { name: 'Email selected' })).toBeDisabled();

    userEvent.click(screen.getByRole('checkbox', { name: /Candidate Name 1/ }));
    expect(screen.getByRole('button', { name: 'Email 1 candidate' })).toBeEnabled();

    const [selectAll] = screen.getAllByRole('checkbox');
    userEvent.click(selectAll);
    userEvent.click(screen.getByRole('button', { name: 'Email 2 candidates' }));
    expect(await screen.findByRole('dialog', { name: 'Email 2 candidates' })).toBeInTheDocument();
});

/** The page with a stand-in for the browser's Back button, which can land on a page with no internship. */
const WithBack = () => {
    const navigate = useNavigate();
    return (
        <>
            <button type="button" onClick={() => navigate(-1)}>
                Browser back
            </button>
            <button type="button" onClick={() => navigate(1)}>
                Browser forward
            </button>
            <IntelligentRanking />
        </>
    );
};

test('an email draft keeps the internship it was opened for when the page moves to another', async () => {
    const calls = fakeBackend([
        ['get', '/internship/my-posts', POSTS],
        ['post', '/filter/rank-candidates/1', ranking([candidate(1), candidate(2)])],
        ['post', '/filter/rank-candidates/2', ranking([candidate(2)])],
        ['post', '/candidate-emails/send-to-candidates', { emails_sent: 1, failed_emails: 0 }],
    ]);
    renderAt(<WithBack />, '/intelligent-ranking');
    await rankFor('Backend Intern');
    await screen.findByText('Candidate Name 1');
    await rankFor('Frontend Intern');
    userEvent.click(await screen.findByRole('button', { name: 'Candidate Name 2' }));
    userEvent.click(await screen.findByRole('button', { name: 'Email' }));
    await screen.findByRole('dialog', { name: 'Email 1 candidate' });

    userEvent.click(screen.getByText('Browser back'));
    await screen.findByText('Candidate Name 1');
    // The detail panel behind the draft belonged to the other internship
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    userEvent.click(screen.getByText('Browser forward'));
    await waitFor(() => expect(screen.queryByText('Candidate Name 1')).not.toBeInTheDocument());
    await screen.findAllByText('Candidate Name 2');
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    userEvent.click(screen.getByRole('button', { name: 'Send to 1 candidate' }));

    // The result stays until it is closed, so nothing can close the next draft later
    await screen.findByText('Sent 1.');
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    const { body } = calls.find((c) => c.path === '/candidate-emails/send-to-candidates');
    expect(body).toMatchObject({ internship_id: 2, candidate_ids: [2] });
    expect(body.subject).toMatch(/Frontend Intern$/);
});

test('a ranking that arrives after the internship is gone is dropped', async () => {
    let finish;
    fakeBackend([
        ['get', '/internship/my-posts', POSTS],
        ['post', '/filter/rank-candidates/1', () => new Promise((resolve) => (finish = resolve))],
    ]);
    renderAt(<WithBack />, '/intelligent-ranking');
    await rankFor('Backend Intern');
    userEvent.click(screen.getByText('Browser back'));
    expect(await screen.findByText('Pick an internship to see its candidates')).toBeInTheDocument();

    await act(async () => finish(ranking([candidate(1)])));

    expect(screen.queryByText('Candidate Name 1')).not.toBeInTheDocument();
});

test('filters that leave nobody say so in plain words', async () => {
    fakeBackend([
        ['get', '/internship/my-posts', POSTS],
        ['post', '/filter/rank-candidates/1', ranking([], { total_before_filter: 53, message: 'Ranked 0 (instant!)' })],
    ]);
    renderAt(<IntelligentRanking />, '/intelligent-ranking');
    await rankFor('Backend Intern');

    expect(await screen.findByText(/^No one fits these filters/)).toBeInTheDocument();
});

describe.each(['desktop', 'phone'])('skills spelled with other capitals on a %s', (screenSize) => {
    beforeEach(() => {
        stubScreen(screenSize);
    });
    afterEach(() => vi.unstubAllGlobals());

    test('count as the same skill in the list and in the detail, and a longer name does not', async () => {
        const details = (matched, missing) => ({
            match_details: { matched_required_skills: matched, missing_required_skills: missing },
        });
        fakeBackend([
            ['get', '/internship/my-posts', [{ ...POSTS[0], required_skills: ['react', 'Docker'] }]],
            [
                'post',
                '/filter/rank-candidates/1',
                ranking([
                    candidate(1, { skills: ['React', 'React Native'], ...details(['React'], ['Docker']) }),
                    candidate(2, { skills: ['React Native'], ...details([], ['react', 'Docker']) }),
                ]),
            ],
        ]);
        renderAt(<IntelligentRanking />, '/intelligent-ranking');
        await rankFor('Backend Intern');
        await screen.findByText('Candidate Name 1');

        if (screenSize === 'desktop') {
            expect(screen.getByRole('columnheader', { name: 'react 1 of 2' })).toBeInTheDocument();
            expect(screen.getAllByRole('cell', { name: 'Has react' })).toHaveLength(1);
        } else {
            expect(screen.getByText('1 of 2 skills')).toBeInTheDocument();
            expect(screen.getByText('0 of 2 skills')).toBeInTheDocument();
        }

        userEvent.click(screen.getByRole('button', { name: 'Candidate Name 1' }));
        const drawer = await screen.findByRole('dialog');
        expect(within(drawer).getByText('Has 1 of the 2 skills you asked for')).toBeInTheDocument();
        expect(within(drawer).getByText('React Native')).toBeInTheDocument();
    });
});

test('a phone can select everyone at once', async () => {
    stubScreen('phone');
    fakeBackend([
        ['get', '/internship/my-posts', POSTS],
        ['post', '/filter/rank-candidates/1', ranking([candidate(1), candidate(2)])],
    ]);
    renderAt(<IntelligentRanking />, '/intelligent-ranking');
    await rankFor('Backend Intern');

    userEvent.click(await screen.findByRole('checkbox', { name: 'Select all 2' }));

    expect(screen.getByRole('button', { name: 'Email 2 candidates' })).toBeEnabled();
    vi.unstubAllGlobals();
});
