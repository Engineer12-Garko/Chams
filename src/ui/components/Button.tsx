import type { ButtonHTMLAttributes } from 'react';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary';
};

export function Button({ variant = 'primary', type = 'button', ...props }: ButtonProps) {
  const className = variant === 'secondary' ? 'btn secondary' : 'btn';
  return <button type={type} className={className} {...props} />;
}
