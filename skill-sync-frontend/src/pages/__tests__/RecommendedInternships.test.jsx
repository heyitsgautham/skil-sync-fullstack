import React from 'react';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RecommendedInternships from '../RecommendedInternships';
import { fakeBackend, fail, signIn, student } from '../../testUtils/backend';
import { renderAt } from '../../testUtils/render';

vi.mock('../../services/api');

const listing = (id, score, location, skills = ['Python']) => ({
    id,
    title: `Internship ${id}`,
    company_name: `Company ${id}`,
    description: `Description ${id}`,
    match_score: score,
    location,
    required_skills: skills,
    has_applied: false,
});

const SEVEN = [
    listing(1, 55, 'Remote'),
    listing(2, 92, 'Chennai'),
    listing(3, 70, 'Remote', ['React']),
    listing(4, 81, 'Pune'),
    listing(5, 64, 'Remote'),
    listing(6, 88, 'Remote', ['Go']),
    listing(7, 40, 'Delhi'),
];

const titles = () => screen.queryAllByText(/^Internship \d$/).map((node) => node.textContent);

beforeEach(() => {
    localStorage.clear();
    signIn(student);
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => vi.restoreAllMocks());

test('shows the best matches first', async () => {
    const calls = fakeBackend([['get', '/internship/match', SEVEN]]);
    renderAt(<RecommendedInternships />, '/recommendations');

    await screen.findByText('Internship 2');

    expect(titles().slice(0, 3)).toEqual(['Internship 2', 'Internship 6', 'Internship 4']);
    expect(calls[0].params).toEqual({ top_k: 50 });
});

test('the second page holds the rest, even from a link saved with five per page', async () => {
    const twelve = Array.from({ length: 12 }, (_, i) => ({ ...listing(i, 99 - i, 'Remote'), title: `Post ${i + 1}` }));
    fakeBackend([['get', '/internship/match', twelve]]);
    renderAt(<RecommendedInternships />, '/recommendations?page=2&pageSize=5');

    expect(await screen.findByText('Post 11')).toBeInTheDocument();
    expect(screen.getByText('Post 12')).toBeInTheDocument();
    expect(screen.queryByText('Post 10')).not.toBeInTheDocument();
    expect(screen.getByText('11 to 12 of 12')).toBeInTheDocument();

    userEvent.click(screen.getByRole('button', { name: 'Go to page 1' }));
    expect(await screen.findByText('Post 10')).toBeInTheDocument();
});

test('filters from the URL apply to the list', async () => {
    fakeBackend([['get', '/internship/match', SEVEN]]);
    renderAt(<RecommendedInternships />, '/recommendations?minScore=60&location=remote');

    await screen.findByText('Internship 6');

    expect(titles()).toEqual(['Internship 6', 'Internship 3', 'Internship 5']);
});

test('ascending sort reverses the order', async () => {
    fakeBackend([['get', '/internship/match', SEVEN]]);
    renderAt(<RecommendedInternships />, '/recommendations?sortOrder=asc&pageSize=10');

    await screen.findByText('Internship 7');

    expect(titles()[0]).toBe('Internship 7');
    userEvent.click(screen.getByRole('combobox', { name: 'Sort' }));
    userEvent.click(await screen.findByRole('option', { name: 'Best match first' }));
    expect(titles()[0]).toBe('Internship 2');
});

test('filters that match nothing show the no-match state', async () => {
    fakeBackend([['get', '/internship/match', SEVEN]]);
    renderAt(<RecommendedInternships />, '/recommendations?minScore=99');

    expect(await screen.findByText('7 internships are hidden by them.')).toBeInTheDocument();
    userEvent.click(screen.getByRole('button', { name: 'Show everything' }));
    expect(await screen.findByText('Internship 2')).toBeInTheDocument();
});

test('a student without a resume is sent to upload one', async () => {
    fakeBackend([['get', '/internship/match', fail(404, 'No active resume found. Please upload a resume first.')]]);
    renderAt(<RecommendedInternships />, '/recommendations');

    const alert = await screen.findByRole('alert');
    expect(within(alert).getByText(/No active resume found/)).toBeInTheDocument();
    userEvent.click(within(alert).getByRole('link', { name: 'Upload resume' }));
    expect(screen.getByTestId('navigated-away')).toBeInTheDocument();
});

test('validation errors are joined into one message', async () => {
    fakeBackend([['get', '/internship/match', fail(422, [{ msg: 'top_k too large' }, { msg: 'bad token' }])]]);
    renderAt(<RecommendedInternships />, '/recommendations');

    expect(await screen.findByText('top_k too large, bad token')).toBeInTheDocument();
});

test('posted within reads the date the API sends', async () => {
    const daysAgo = (days) => new Date(Date.now() - days * 86_400_000).toISOString();
    const dated = [
        { ...listing(1, 90, 'Remote'), created_at: daysAgo(3) },
        { ...listing(2, 80, 'Remote'), created_at: daysAgo(20) },
    ];
    fakeBackend([['get', '/internship/match', dated]]);
    renderAt(<RecommendedInternships />, '/recommendations?daysPosted=7');

    await screen.findByText('Internship 1');

    expect(titles()).toEqual(['Internship 1']);
});

test('the full description is one click away', async () => {
    fakeBackend([['get', '/internship/match', [{ ...listing(1, 90, 'Remote'), description: 'Every word of it' }]]]);
    renderAt(<RecommendedInternships />, '/recommendations');

    userEvent.click(await screen.findByRole('button', { name: 'Details' }));

    const dialog = await screen.findByRole('dialog', { name: 'Internship 1' });
    expect(within(dialog).getByText('Every word of it')).toBeInTheDocument();
    expect(within(dialog).queryByRole('button', { name: 'Edit internship' })).not.toBeInTheDocument();
});
