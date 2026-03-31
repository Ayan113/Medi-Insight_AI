import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

test('renders MediInsight AI homepage copy', () => {
  render(<App />);
  expect(
    screen.getByRole('heading', {
      name: /MediInsight AI brings diagnostics, planning, and patient support into one polished workspace\./i,
    })
  ).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Explore Services/i })).toBeInTheDocument();
});
