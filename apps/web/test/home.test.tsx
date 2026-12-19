import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { makeStore } from '../src/app/store';
import HomePage from '../src/pages/HomePage';

const user = { id: 'u1', email: 'ana@example.com', displayName: 'Ana' };

function open(signedIn = false) {
  const session = signedIn
    ? ({ status: 'authenticated', accessToken: 'token', user } as const)
    : ({ status: 'anonymous', accessToken: null, user: null } as const);
  render(
    <Provider store={makeStore(session)}>
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    </Provider>,
  );
}

const archive = () => screen.getByRole('link', { name: /Ver las imágenes/ });

describe('home', () => {
  it('leads to the archive and invites a visitor to sign up', () => {
    open();

    expect(archive()).toHaveAttribute('href', '/explorar');
    expect(screen.getByRole('link', { name: /Crear cuenta gratis/ })).toHaveAttribute(
      'href',
      '/registro',
    );
  });

  it('does not ask someone signed in to sign up', () => {
    open(true);

    expect(screen.queryByRole('link', { name: /Crear/ })).not.toBeInTheDocument();
    expect(archive()).toHaveAttribute('href', '/explorar');
  });
});
