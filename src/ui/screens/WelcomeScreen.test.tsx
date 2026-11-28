import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';

import { WelcomeScreen } from './WelcomeScreen';

describe('WelcomeScreen', () => {
  it('shows the designed headlines and both roles', () => {
    render(
      <MemoryRouter>
        <WelcomeScreen />
      </MemoryRouter>,
    );
    expect(screen.getByText(/Fresh from the farm/)).toBeInTheDocument();
    expect(screen.getByText(/straight to your shop/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /I am a farmer/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /I am a buyer/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Log in' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Browse farmers' })).toBeInTheDocument();
  });
});
