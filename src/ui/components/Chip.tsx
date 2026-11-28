type ChipProps = {
  label: string;
  pressed: boolean;
  onToggle: () => void;
};

export function Chip({ label, pressed, onToggle }: ChipProps) {
  return (
    <button type="button" className="chip" aria-pressed={pressed} onClick={onToggle}>
      {label}
    </button>
  );
}

export function ProgressTrack({ filled, label }: { filled: 1 | 2 | 3; label: string }) {
  return (
    <div className="progress" role="img" aria-label={label}>
      {[0, 1, 2].map((index) => (
        <span key={index} className={index < filled ? 'on' : undefined} />
      ))}
    </div>
  );
}
