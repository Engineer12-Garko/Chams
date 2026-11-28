import { useNavigate } from 'react-router-dom';

export type BackAction = { type: 'history' } | { type: 'path'; path: string };

/**
 * Prefer an in-app history step. On a cold deep link (history index 0 / missing),
 * go to `fallback` instead of leaving the site via empty browser history.
 */
export function resolveBackAction(historyIndex: number | undefined, fallback: string): BackAction {
  if (typeof historyIndex === 'number' && historyIndex > 0) {
    return { type: 'history' };
  }
  return { type: 'path', path: fallback };
}

export function useBackNavigation(fallback: string): () => void {
  const navigate = useNavigate();
  return () => {
    const index = (window.history.state as { idx?: number } | null)?.idx;
    const action = resolveBackAction(index, fallback);
    if (action.type === 'history') {
      void navigate(-1);
      return;
    }
    void navigate(action.path);
  };
}
