import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { App } from '../src/app/App';

describe('App', () => {
  it('should render home', () => {
    render(<App />);
    expect(screen.getByText('home')).toBeInTheDocument();
  });
});
