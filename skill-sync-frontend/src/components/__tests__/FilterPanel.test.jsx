import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FilterPanel from '../FilterPanel';

const DEFAULTS = { minScore: 0, maxScore: 100, skills: [], location: '' };

function renderPanel(props = {}) {
    const onFilterChange = vi.fn();
    const onClear = vi.fn();
    const utils = render(
        <FilterPanel
            filters={DEFAULTS}
            onFilterChange={onFilterChange}
            onClear={onClear}
            availableSkills={['Python', 'React', 'SQL']}
            {...props}
        />,
    );
    userEvent.click(screen.getByRole('button', { name: /^Filters/ }));
    return { ...utils, onFilterChange, onClear };
}

const applyButton = () => screen.getByRole('button', { name: /Apply filters/ });

test('edits wait for Apply filters, which sends every field at once', () => {
    const { onFilterChange } = renderPanel();
    expect(applyButton()).toBeDisabled();

    userEvent.type(screen.getByLabelText('Location'), 'Chennai');
    userEvent.click(screen.getByLabelText('Skills'));
    userEvent.click(screen.getByRole('option', { name: 'React' }));

    expect(onFilterChange).not.toHaveBeenCalled();
    expect(applyButton()).toBeEnabled();

    userEvent.click(applyButton());

    expect(onFilterChange).toHaveBeenCalledWith({ ...DEFAULTS, location: 'Chennai', skills: ['React'] });
});

test('a posted-within choice is applied with the rest', () => {
    const { onFilterChange } = renderPanel();

    // The select is labelled, so assistive technology announces what it filters
    userEvent.click(screen.getByRole('combobox', { name: 'Posted within' }));
    userEvent.click(within(screen.getByRole('listbox')).getByRole('option', { name: 'Last 14 days' }));
    userEvent.click(applyButton());

    expect(onFilterChange).toHaveBeenCalledWith({ ...DEFAULTS, daysPosted: 14 });
});

test('the header counts only filters that differ from the defaults, and Clear filters clears them', () => {
    const { onClear } = renderPanel({
        filters: { ...DEFAULTS, minScore: 60, skills: ['SQL'], location: 'Pune' },
    });

    expect(screen.getByRole('button', { name: 'Filters, 3 on' })).toBeInTheDocument();
    userEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

    expect(onClear).toHaveBeenCalledTimes(1);
    // Clearing does not also collapse the panel through the header's click handler
    expect(screen.getByLabelText('Location')).toBeVisible();
});

test('with default filters there is no count and no Clear filters', () => {
    renderPanel();

    expect(screen.getByRole('button', { name: 'Filters' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument();
});

test('new filters from the parent replace unsaved edits', () => {
    const { rerender, onFilterChange, onClear } = renderPanel();
    userEvent.type(screen.getByLabelText('Location'), 'Delhi');

    rerender(
        <FilterPanel
            filters={{ ...DEFAULTS, location: 'Remote' }}
            onFilterChange={onFilterChange}
            onClear={onClear}
            availableSkills={[]}
        />,
    );

    expect(screen.getByLabelText('Location')).toHaveValue('Remote');
    expect(applyButton()).toBeDisabled();
    expect(screen.queryByLabelText('Skills')).not.toBeInTheDocument();
});

test('the match range sends both ends', () => {
    const { onFilterChange } = renderPanel();

    fireEvent.change(screen.getByRole('slider', { name: 'Lowest match' }), { target: { value: 40 } });
    expect(screen.getByText('Match, 40% to 100%')).toBeInTheDocument();
    userEvent.click(applyButton());

    expect(onFilterChange).toHaveBeenCalledWith({ ...DEFAULTS, minScore: 40, maxScore: 100 });
});
