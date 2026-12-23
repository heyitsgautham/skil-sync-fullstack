/** Split required skills into the ones a person has and the ones they lack, ignoring case. */
export const splitSkills = (required = [], owned = []) => {
    const has = new Set(owned.map((skill) => skill.toLowerCase()));
    return {
        matched: required.filter((skill) => has.has(skill.toLowerCase())),
        missing: required.filter((skill) => !has.has(skill.toLowerCase())),
    };
};

/** "3 of 7 skills", with the noun agreeing with the total. */
export const skillCount = (matched, total) => `${matched} of ${total} ${total === 1 ? 'skill' : 'skills'}`;

/** "No experience", "6 months", "1 year" or "1.5 years" from a number of years. */
export const experienceText = (years) => {
    if (!years) return 'No experience';
    if (years < 1) {
        const months = Math.round(years * 12);
        return `${months} ${months === 1 ? 'month' : 'months'}`;
    }
    const rounded = Math.round(years * 10) / 10;
    return `${rounded} ${rounded === 1 ? 'year' : 'years'}`;
};
