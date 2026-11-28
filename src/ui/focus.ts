/** Move keyboard focus to the first invalid control after a failed submit. */
export function focusFirstInvalid(root: ParentNode | null): void {
  if (!root) return;
  const target = root.querySelector<HTMLElement>(
    'input[aria-invalid="true"], textarea[aria-invalid="true"], [aria-invalid="true"]',
  );
  target?.focus();
  target?.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

/** After a route change, park focus on the screen landmark for assistive tech. */
export function focusMain(): void {
  const main = document.getElementById('main');
  if (!main) return;
  if (!main.hasAttribute('tabindex')) main.tabIndex = -1;
  main.focus({ preventScroll: true });
}
