import type { ButtonHTMLAttributes } from 'react';

export type ButtonVariant = 'primary' | 'secondary';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

/** Shared class for real buttons and for Link / anchor surfaces that must not nest a button. */
export function buttonClassName(variant: ButtonVariant = 'primary'): string {
  return variant === 'secondary' ? 'btn secondary' : 'btn';
}

export function Button({ variant = 'primary', type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={buttonClassName(variant)} {...props} />;
}
