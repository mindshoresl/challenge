import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { App } from '../src/app/App';

describe('App', () => {
  it('should render dark mode hint', () => {
    render(<App />);
    expect(screen.getByText((content) => content.includes('toggle dark mode'))).toBeInTheDocument();
  });
});
