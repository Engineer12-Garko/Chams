import {
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react';

type Shared = {
  label: string;
  hint?: string;
  error?: string;
};

type TextFieldProps = Shared &
  InputHTMLAttributes<HTMLInputElement> & {
    multiline?: false;
  };

type AreaProps = Shared &
  TextareaHTMLAttributes<HTMLTextAreaElement> & {
    multiline: true;
  };

function describedBy(
  hintId: string,
  errorId: string,
  hint?: string,
  error?: string,
): string | undefined {
  const ids = [hint ? hintId : '', error ? errorId : ''].filter((id) => id.length > 0);
  return ids.length > 0 ? ids.join(' ') : undefined;
}

export function TextField({
  label,
  hint,
  error,
  id,
  multiline,
  ...props
}: TextFieldProps | AreaProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;
  const described = describedBy(hintId, errorId, hint, error);
  return (
    <label className="field" htmlFor={fieldId}>
      <span>{label}</span>
      {multiline ? (
        <textarea
          id={fieldId}
          aria-invalid={error ? true : undefined}
          aria-describedby={described}
          {...(props as TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : (
        <input
          id={fieldId}
          aria-invalid={error ? true : undefined}
          aria-describedby={described}
          {...(props as InputHTMLAttributes<HTMLInputElement>)}
        />
      )}
      {hint ? (
        <p id={hintId} className="hint">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="error" role="alert">
          {error}
        </p>
      ) : null}
    </label>
  );
}

type PasswordFieldProps = Shared & InputHTMLAttributes<HTMLInputElement>;

export function PasswordField({ label, hint, error, id, ...props }: PasswordFieldProps) {
  const generated = useId();
  const fieldId = id ?? generated;
  const [visible, setVisible] = useState(false);
  const hintId = `${fieldId}-hint`;
  const errorId = `${fieldId}-error`;
  return (
    <div className="field">
      <label htmlFor={fieldId}>{label}</label>
      <div className="password-wrap">
        <input
          id={fieldId}
          type={visible ? 'text' : 'password'}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(hintId, errorId, hint, error)}
          {...props}
        />
        <button
          type="button"
          className="ghost"
          onClick={() => {
            setVisible((current) => !current);
          }}
          aria-pressed={visible}
        >
          {visible ? 'Hide' : 'Show'}
        </button>
      </div>
      {hint ? (
        <p id={hintId} className="hint">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function FieldError({ children }: { children: ReactNode }) {
  return (
    <p className="form-error" role="alert">
      {children}
    </p>
  );
}
