export function Spinner({ size = 'medium' }) {
  return (
    <span
      aria-label="Loading"
      className={`spinner spinner--${size}`}
      role="status"
    />
  )
}
