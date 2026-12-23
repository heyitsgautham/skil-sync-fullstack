import React from 'react';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import IntelligentRanking from '../IntelligentRanking';
import Dashboard from '../Dashboard';
import InternshipList from '../InternshipList';
import { admin, company, fakeBackend, signIn, student } from '../../testUtils/backend';
import { renderAt } from '../../testUtils/render';

vi.mock('../../services/api');

const POSTS = [
    { id: 1, title: 'Backend Intern', location: 'Chennai', required_skills: ['Python', 'Docker', 'Redis'] },
    { id: 2, title: 'Frontend Intern', location: 'Remote', required_skills: ['React'] },
];

const candidate = (n, name, has, lacks, extra = {}) => ({
    candidate_id: n,
    candidate_name: name,
    student_id: n,
    student_name: name,
    match_score: 90 - n * 5,
    total_experience_years: 1,
    skills: [...has, 'Git'],
    component_scores: { skills_match: 70, experience_match: 100, semantic_similarity: 65 },
    match_details: {
        matched_required_skills: has,
        missing_required_skills: lacks,
        matched_preferred_skills: [],
        missing_preferred_skills: [],
    },
    scoring_breakdown: { has_tailored: false },
    is_flagged: false,
    ...extra,
});

const MIRA = candidate(1, 'Mira Bajaj', ['Python', 'Docker'], ['Redis']);
const KABIR = candidate(2, 'Kabir Mehta', ['Python'], ['Docker', 'Redis']);

const rankingRoutes = (candidates, extra = {}) => [
    ['get', '/internship/my-posts', POSTS],
    [
        'post',
        '/filter/rank-candidates/1',
        { ranked_candidates: candidates, total_candidates: candidates.length, ...extra },
    ],
];

const pickInternship = async (name) => {
    const select = await screen.findByRole('combobox', { name: 'Internship' });
    await waitFor(() => expect(select).not.toHaveAttribute('aria-disabled', 'true'));
    userEvent.click(select);
    userEvent.click(await screen.findByRole('option', { name: new RegExp(name) }));
};

beforeEach(() => {
    localStorage.clear();
    vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => vi.restoreAllMocks());

test('picking an internship is enough to compare every candidate against each required skill', async () => {
    signIn(company);
    fakeBackend(rankingRoutes([MIRA, KABIR]));
    renderAt(<IntelligentRanking />, '/intelligent-ranking');

    await pickInternship('Backend Intern');

    const mira = await screen.findByRole('row', { name: /Mira Bajaj/ });
    expect(within(mira).getByRole('cell', { name: 'Has Python' })).toBeInTheDocument();
    expect(within(mira).getByRole('cell', { name: 'Has Docker' })).toBeInTheDocument();
    expect(within(mira).getByRole('cell', { name: 'Missing Redis' })).toBeInTheDocument();

    const kabir = screen.getByRole('row', { name: /Kabir Mehta/ });
    expect(within(kabir).getByRole('cell', { name: 'Missing Docker' })).toBeInTheDocument();

    expect(screen.getByRole('columnheader', { name: /Python.*2 of 2/ })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /Docker.*1 of 2/ })).toBeInTheDocument();
});

test('a link from the overview opens the ranking for that internship', async () => {
    signIn(company);
    fakeBackend(rankingRoutes([MIRA]));
    renderAt(<IntelligentRanking />, '/intelligent-ranking?internship=1');

    expect(await screen.findByRole('row', { name: /Mira Bajaj/ })).toBeInTheDocument();
});

test('opening a candidate shows what they have, what they lack and how the score adds up', async () => {
    signIn(company);
    fakeBackend(rankingRoutes([MIRA, KABIR]));
    renderAt(<IntelligentRanking />, '/intelligent-ranking?internship=1');

    userEvent.click(await screen.findByRole('button', { name: 'Mira Bajaj' }));

    const detail = await screen.findByRole('dialog', { name: 'Mira Bajaj' });
    expect(within(detail).getByText('Has 2 of the 3 skills you asked for')).toBeInTheDocument();
    expect(within(detail).getByRole('meter', { name: 'Skills' })).toHaveAttribute('aria-valuenow', '70');
    expect(within(detail).getByRole('button', { name: 'View resume' })).toBeInTheDocument();
    expect(within(detail).getByRole('button', { name: 'Email' })).toBeInTheDocument();
});

test('an anonymized company never sees a name, even when writing to a candidate', async () => {
    signIn(company);
    fakeBackend(rankingRoutes([MIRA, KABIR], { anonymization_enabled: true }));
    renderAt(<IntelligentRanking />, '/intelligent-ranking?internship=1');

    userEvent.click(await screen.findByRole('checkbox', { name: 'Select Candidate 1' }));
    userEvent.click(screen.getByRole('button', { name: 'Email 1 candidate' }));

    const email = await screen.findByRole('dialog', { name: /Email/ });
    expect(within(email).getByText('Candidate 1')).toBeInTheDocument();
    expect(document.body).not.toHaveTextContent('Mira Bajaj');
    expect(document.body).not.toHaveTextContent('Kabir Mehta');
});

test("a company's overview lists strong matches per internship and leads to its candidates", async () => {
    signIn(company);
    fakeBackend([
        [
            'get',
            '/profile/job-email-stats',
            {
                jobs: [
                    {
                        internship_id: 1,
                        internship_title: 'Backend Intern',
                        total_applicants: 9,
                        great_matches: 2,
                        good_matches: 4,
                        bad_matches: 3,
                    },
                ],
            },
        ],
    ]);
    renderAt(<Dashboard />, '/dashboard');

    const row = await screen.findByRole('row', { name: /Backend Intern/ });
    expect(within(row).getByRole('cell', { name: '2' })).toBeInTheDocument();
    expect(within(row).getByRole('link', { name: 'Backend Intern' })).toHaveAttribute(
        'href',
        '/intelligent-ranking?internship=1',
    );
});

test("a student's overview shows their resume, applications and best matches", async () => {
    signIn(student);
    fakeBackend([
        [
            'get',
            '/resume/my-resumes',
            [
                {
                    id: 5,
                    file_name: 'asha.pdf',
                    is_active: 1,
                    extracted_skills: ['Python'],
                    created_at: '2026-10-01 10:00:00',
                },
            ],
        ],
        [
            'get',
            '/internship/applications/my-applications',
            [{ id: 1, internship_id: 2, status: 'shortlisted', internship_title: 'Frontend Intern' }],
        ],
        ['get', '/internship/match', [{ ...POSTS[0], match_score: 82, company_name: 'Acme Labs' }]],
    ]);
    renderAt(<Dashboard />, '/dashboard');

    expect(await screen.findByText('asha.pdf')).toBeInTheDocument();
    expect(await screen.findByText('Shortlisted')).toBeInTheDocument();
    expect(await screen.findByText('You have 1 of 3 skills')).toBeInTheDocument();
});

test("an admin's overview says when resumes are not ready for matching", async () => {
    signIn(admin);
    fakeBackend([
        [
            'get',
            '/admin/system-status',
            {
                resumes: { total: 12, with_embeddings: 10 },
                internships: { total: 3, active: 2 },
                matches: { total: 40 },
            },
        ],
    ]);
    renderAt(<Dashboard />, '/dashboard');

    expect(await screen.findByText('2 of 12 resumes are not ready for matching')).toBeInTheDocument();
});

test('a student sees which required skills they have on each internship', async () => {
    signIn(student);
    fakeBackend([
        ['get', '/internship/list', POSTS.map((p) => ({ ...p, description: 'Build things' }))],
        ['get', '/internship/applications/my-applications', []],
        ['get', '/profile/me', { skills: ['python', 'React'] }],
    ]);
    renderAt(<InternshipList />, '/internships');

    expect(await screen.findByText('You have 1 of 3 skills')).toBeInTheDocument();
    expect(screen.getByText('You have 1 of 1 skill')).toBeInTheDocument();
});
