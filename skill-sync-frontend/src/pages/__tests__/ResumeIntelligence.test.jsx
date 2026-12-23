import React from 'react';
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import toast from 'react-hot-toast';
import ResumeIntelligence from '../ResumeIntelligence';
import { fakeBackend, fail, signIn, student } from '../../testUtils/backend';
import { renderAt } from '../../testUtils/render';

vi.mock('../../services/api');
vi.mock('react-hot-toast', () => {
    const toast = vi.fn();
    toast.success = vi.fn();
    toast.error = vi.fn();
    return { __esModule: true, default: toast, Toaster: () => null };
});

const RESUMES = [
    {
        id: 5,
        file_name: 'asha_cv.pdf',
        created_at: '2026-10-01T10:00:00',
        is_active: 1,
        extracted_skills: ['Python', 'SQL', 'Docker', 'AWS'],
    },
    { id: 6, file_name: 'asha_old.pdf', created_at: '2026-09-01T10:00:00', is_active: 0, extracted_skills: [] },
];

const PARSED = {
    personal_info: { name: 'Asha Raman', email: 'asha@example.com', phone: '98765', location: 'Chennai' },
    summary: 'Backend developer who ships FastAPI services.',
    skills: { technical: ['Python', 'FastAPI'], soft: ['Leadership'] },
    all_skills: ['Python', 'FastAPI', 'Leadership'],
    total_experience_years: 1.5,
    experience: [
        { role: 'Intern', company: 'Acme', start_date: '2024-01', end_date: '2024-07', description: 'Built APIs' },
    ],
    education: [{ degree: 'B.Tech', field: 'CS', institution: 'Anna University', year: '2025' }],
    projects: [{ name: 'SkillSync', description: 'Resume matching' }],
    certifications: [{ name: 'AWS Cloud Practitioner' }],
};

beforeEach(() => {
    localStorage.clear();
    signIn(student);
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
    vi.restoreAllMocks();
});

test("lists the student's resumes and opens on the one in use", async () => {
    const calls = fakeBackend([
        ['get', '/resume/my-resumes', RESUMES],
        ['get', '/resume/5/parsed-data', { structured_data: PARSED }],
    ]);
    renderAt(<ResumeIntelligence />, '/resume-intelligence');

    expect(await screen.findByText('asha_cv.pdf')).toBeInTheDocument();
    expect(screen.getByText('asha_old.pdf')).toBeInTheDocument();
    expect(await screen.findByText('Backend developer who ships FastAPI services.')).toBeInTheDocument();
    // Looking at it changes nothing on the server
    expect(calls.every((c) => c.method === 'get')).toBe(true);
});

test('shows the empty state when there are no resumes', async () => {
    fakeBackend([['get', '/resume/my-resumes', []]]);
    renderAt(<ResumeIntelligence />, '/resume-intelligence');

    expect(await screen.findByText('What we read from your resume shows up here.')).toBeInTheDocument();
});

test('opening a resume activates it, shows the analysis and saves skills to the profile', async () => {
    const calls = fakeBackend([
        ['get', '/resume/my-resumes', RESUMES],
        ['put', '/resume/6/activate', {}],
        ['get', '/resume/6/parsed-data', { structured_data: PARSED, processing_details: { skills_extracted: 3 } }],
        ['put', '/students/profile', { message: 'ok' }],
    ]);
    renderAt(<ResumeIntelligence />, '/resume-intelligence');

    userEvent.click(await screen.findByText('asha_old.pdf'));

    expect(await screen.findByText('Backend developer who ships FastAPI services.')).toBeInTheDocument();
    expect(screen.getByText('Intern at Acme')).toBeInTheDocument();
    expect(screen.getByText('Anna University, 2025')).toBeInTheDocument();
    expect(screen.getByText('Experience, 1.5 years')).toBeInTheDocument();
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith('This resume is now in use'));
    expect(calls.find((c) => c.path === '/students/profile').body).toEqual({
        skills: ['Python', 'FastAPI', 'Leadership'],
        total_experience_years: 1.5,
    });
});

test('a failed analysis load shows the server error', async () => {
    fakeBackend([
        ['get', '/resume/my-resumes', RESUMES],
        ['put', '/resume/5/activate', {}],
        ['get', '/resume/5/parsed-data', fail(404, 'Resume has not been parsed yet')],
    ]);
    renderAt(<ResumeIntelligence />, '/resume-intelligence');

    userEvent.click(await screen.findByText('asha_cv.pdf'));

    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Resume has not been parsed yet'));
});

test('deleting asks for confirmation first', async () => {
    const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
    const calls = fakeBackend([
        ['get', '/resume/my-resumes', RESUMES],
        ['delete', '/resume/6', null],
    ]);
    renderAt(<ResumeIntelligence />, '/resume-intelligence');
    await screen.findByText('asha_old.pdf');
    const deleteOld = screen.getByRole('button', { name: 'Delete asha_old.pdf' });

    userEvent.click(deleteOld);
    expect(calls.some((c) => c.method === 'delete')).toBe(false);

    userEvent.click(deleteOld);
    await waitFor(() => expect(toast.success).toHaveBeenCalledWith('Resume deleted'));
    expect(confirm).toHaveBeenCalledWith('Are you sure you want to delete "asha_old.pdf"?');
    expect(calls.filter((c) => c.path === '/resume/my-resumes')).toHaveLength(2);
});

test('uploading a new resume reads it, without making the student wait longer than the server takes', async () => {
    const calls = fakeBackend([
        ['get', '/resume/my-resumes', []],
        ['post', '/filter/parse-resume', { structured_data: PARSED, processing_details: { skills_extracted: 3 } }],
        ['put', '/students/profile', { message: 'ok' }],
    ]);
    renderAt(<ResumeIntelligence />, '/resume-intelligence');
    await screen.findByText('What we read from your resume shows up here.');

    const input = screen.getByLabelText('Choose file');
    fireEvent.change(input, { target: { files: [new File(['%PDF'], 'new_cv.pdf', { type: 'application/pdf' })] } });
    userEvent.click(screen.getByRole('button', { name: 'Read resume' }));

    expect(await screen.findByText('Backend developer who ships FastAPI services.')).toBeInTheDocument();
    expect(toast.success).toHaveBeenCalledWith('Resume read, and your profile is up to date');
    expect(calls.find((c) => c.path === '/filter/parse-resume').body).toBeInstanceOf(FormData);
});

test('rejects files that are not resumes', async () => {
    fakeBackend([['get', '/resume/my-resumes', []]]);
    renderAt(<ResumeIntelligence />, '/resume-intelligence');
    await screen.findByText('What we read from your resume shows up here.');

    const input = screen.getByLabelText('Choose file');
    fireEvent.change(input, { target: { files: [new File(['x'], 'photo.png', { type: 'image/png' })] } });

    expect(toast.error).toHaveBeenCalledWith('Please upload a PDF, DOCX, DOC, or TXT file');
});

test('the resume in use never appears over a replacement chosen before it loaded', async () => {
    let finish;
    fakeBackend([
        ['get', '/resume/my-resumes', RESUMES],
        ['get', '/resume/5/parsed-data', () => new Promise((resolve) => (finish = resolve))],
        ['post', '/filter/parse-resume', fail(500, 'Could not read this file')],
    ]);
    renderAt(<ResumeIntelligence />, '/resume-intelligence');
    await screen.findByText('asha_cv.pdf');
    await waitFor(() => expect(finish).toBeDefined());

    const replacement = new File(['%PDF'], 'new_cv.pdf', { type: 'application/pdf' });
    fireEvent.change(screen.getByLabelText('Choose file'), { target: { files: [replacement] } });
    userEvent.click(screen.getByRole('button', { name: 'Read resume' }));
    await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Could not read this file'));
    await act(async () => finish({ structured_data: PARSED }));

    expect(screen.getByText(/^new_cv\.pdf/)).toBeInTheDocument();
    expect(screen.queryByText('Backend developer who ships FastAPI services.')).not.toBeInTheDocument();
});
