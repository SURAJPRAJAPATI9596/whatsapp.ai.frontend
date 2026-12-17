export function Input({ label, id, hint, error, className = '', ...props }) {
  return (
    <div className="field">
      {label && <label htmlFor={id}>{label}</label>}
      <input
        aria-describedby={hint || error ? `${id}-message` : undefined}
        aria-invalid={Boolean(error)}
        className={`input ${className}`.trim()}
        id={id}
        {...props}
      />
      {(hint || error) && (
        <span
          className={error ? 'field-message field-message--error' : 'field-message'}
          id={`${id}-message`}
        >
          {error || hint}
        </span>
      )}
    </div>
  )
}
