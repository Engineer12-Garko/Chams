import { act, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { formatTimer, useCountdown } from './useCountdown';

function Timer() {
  const [token, setToken] = useState(0);
  const left = useCountdown(3, token);
  return (
    <>
      <span>{formatTimer(left)}</span>
      <button type="button" onClick={() => setToken((current) => current + 1)}>
        Restart
      </button>
    </>
  );
}

describe('useCountdown', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('formats the clock and stops at zero until it is restarted', () => {
    expect(formatTimer(-4)).toBe('0:00');
    expect(formatTimer(65)).toBe('1:05');
    vi.useFakeTimers();
    render(<Timer />);
    expect(screen.getByText('0:03')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByText('0:00')).toBeInTheDocument();
    act(() => {
      screen.getByRole('button', { name: 'Restart' }).click();
    });
    expect(screen.getByText('0:03')).toBeInTheDocument();
  });
});
