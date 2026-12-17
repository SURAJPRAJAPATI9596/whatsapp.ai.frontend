export function Toggle({ checked, onChange, label, disabled = false }) {
  return (
    <button
      aria-checked={checked}
      aria-label={label}
      className={`toggle${checked ? ' toggle--checked' : ''}`}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      role="switch"
      type="button"
    >
      <span className="toggle-thumb" />
    </button>
  )
}
