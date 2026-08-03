import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import { Layout } from '../components/Layout';
import '@testing-library/jest-dom';

vi.mock('../core/store', () => ({
  useAppSelector: (callback: any) => callback({
    auth: { user: { email: 'astronauta@mindshore.io' }, loading: false, error: null }
  }),
  useAppDispatch: () => vi.fn()
}));

describe('Componente Core: Layout', () => {
  it('Debe renderizar la cabecera espacial con el branding correcto', () => {
    render(
      <BrowserRouter>
        <Layout />
      </BrowserRouter>
    );

    const brandTitle = screen.getByText(/SPACE EXPLORER/i);
    expect(brandTitle).toBeInTheDocument();

    const logoutButton = screen.getByRole('button', { name: /logout/i });
    expect(logoutButton).toBeInTheDocument();
  });
});