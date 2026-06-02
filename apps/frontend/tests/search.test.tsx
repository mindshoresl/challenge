import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { SearchPage } from '../src/pages/search/ui/SearchPage';

vi.mock('@/entities/search/api/search-api', () => ({
  searchNasa: vi.fn().mockResolvedValue({
    items: [
      {
        id: '1',
        title: 'Mars Panorama',
        description: 'Vista panorámica de Marte',
        thumbnail: 'http://example.com/mars.jpg',
        mediaType: 'image',
        dateCreated: '2020-01-01',
        center: 'JPL',
        keywords: ['mars', 'panorama'],
      },
    ],
    totalHits: 1,
    page: 1,
  }),
}));

vi.mock('@/entities/collection/api/collection-api', () => ({
  getCollections: vi.fn().mockResolvedValue([]),
  createCollection: vi.fn(),
  deleteCollection: vi.fn(),
  getCollectionItems: vi.fn().mockResolvedValue([]),
  addCollectionItem: vi.fn(),
  deleteCollectionItem: vi.fn(),
  updateItemTags: vi.fn(),
}));

vi.mock('@/entities/session/lib/auth-store', () => ({
  useAuthStore: vi.fn((selector) =>
    selector({
      status: 'authenticated',
      user: { name: 'Test', email: 'test@test.com' },
      accessToken: 'test-token',
      logout: vi.fn(),
    }),
  ),
  setupAuthCallbacks: vi.fn(),
}));

describe('SearchPage', () => {
  it('renders cards when typing in the search engine', async () => {
    render(
      <MemoryRouter initialEntries={['/search']}>
        <SearchPage />
      </MemoryRouter>,
    );

    const input = screen.getByPlaceholderText(/Busca fotos/i);
    fireEvent.change(input, { target: { value: 'Mars' } });

    await waitFor(
      () => {
        expect(screen.getByText('Mars Panorama')).toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  });
});
