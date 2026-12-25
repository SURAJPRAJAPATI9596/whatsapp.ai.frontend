export function LoadingDots({ className = '', label = 'Loading' }) {
  return (
    <span
      aria-label={label}
      aria-live="polite"
      className={`loading-dots ${className}`.trim()}
      role="status"
    >
      <span className="loading-dots__dot" />
      <span className="loading-dots__dot" />
      <span className="loading-dots__dot" />
    </span>
  )
}