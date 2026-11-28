import { describe, expect, it } from 'vitest';

import { resolveBackAction } from './useBackNavigation';

describe('resolveBackAction', () => {
  it('uses the fallback when this is the first history entry', () => {
    expect(resolveBackAction(0, '/farmers')).toEqual({ type: 'path', path: '/farmers' });
    expect(resolveBackAction(undefined, '/')).toEqual({ type: 'path', path: '/' });
  });

  it('steps back when Charms already has history', () => {
    expect(resolveBackAction(1, '/')).toEqual({ type: 'history' });
    expect(resolveBackAction(3, '/farmers')).toEqual({ type: 'history' });
  });
});
