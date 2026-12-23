import { menuItemsFor, pageTitleFor } from '../layout/navigation';

test('every role starts at the overview and each role sees only its own pages', () => {
    const paths = (role) => menuItemsFor(role).map((item) => item.path);

    for (const role of ['student', 'company', 'admin']) {
        expect(paths(role)[0]).toBe('/dashboard');
    }
    expect(paths('student')).not.toContain('/intelligent-ranking');
    expect(paths('company')).not.toContain('/applications');
    expect(paths('admin')).not.toContain('/company/profile');
    expect(menuItemsFor('guest')).toEqual([]);
});

test('the same path can carry a different name per role', () => {
    const titleFor = (role) => pageTitleFor('/internships', menuItemsFor(role));

    expect(titleFor('student')).toBe('All internships');
    expect(titleFor('company')).toBe('Internships');
    expect(titleFor('admin')).toBe('All internships');
});

test('pages outside the menu have their own title or fall back to SkillSync', () => {
    expect(pageTitleFor('/internships/create', menuItemsFor('company'))).toBe('Post an internship');
    expect(pageTitleFor('/nowhere', menuItemsFor('company'))).toBe('SkillSync');
});
