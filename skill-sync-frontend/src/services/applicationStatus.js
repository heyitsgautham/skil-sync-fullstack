/** How each application status reads on screen, and the palette key that colours it. */
export const APPLICATION_STATUS = {
    pending: { label: 'Under review', tone: 'text.secondary' },
    shortlisted: { label: 'Shortlisted', tone: 'primary.main' },
    accepted: { label: 'Accepted', tone: 'primary.main' },
    rejected: { label: 'Not selected', tone: 'error.main' },
};

export const applicationStatus = (status) => APPLICATION_STATUS[status] || APPLICATION_STATUS.pending;
