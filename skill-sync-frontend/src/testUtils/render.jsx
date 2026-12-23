import React from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

/** Render a page at `path` inside a router, with a catch-all that shows where navigation went. */
export function renderAt(element, path = '/') {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <Routes>
                <Route path={path.split('?')[0]} element={element} />
                <Route path="*" element={<div data-testid="navigated-away" />} />
            </Routes>
        </MemoryRouter>,
    );
}

/** Make media queries answer as a phone, or as a desktop. Undo it with vi.unstubAllGlobals(). */
export const stubScreen = (size) =>
    vi.stubGlobal('matchMedia', (query) => ({
        matches: size === 'phone' && query.includes('max-width'),
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
    }));
