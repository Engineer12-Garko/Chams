/** A failure the UI can show next to a field or as a form-level message. */
export class AppError extends Error {
  readonly field?: string;

  constructor(message: string, field?: string) {
    super(message);
    this.name = 'AppError';
    if (field !== undefined) this.field = field;
  }
}
