export function Dropdown({
  label,
  id,
  options,
  className = '',
  ...props
}) {
  return (
    <div className="field">
      {label && <label htmlFor={id}>{label}</label>}
      <select className={`input select ${className}`.trim()} id={id} {...props}>
        {options.map(({ label: optionLabel, value }) => (
          <option key={value} value={value}>
            {optionLabel}
          </option>
        ))}
      </select>
    </div>
  )
}
