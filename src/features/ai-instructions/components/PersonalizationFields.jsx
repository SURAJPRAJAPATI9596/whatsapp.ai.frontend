import { X } from 'lucide-react'

export function PersonalizationField({
  children,
  error,
  hint,
  label,
  required = false,
}) {
  return (
    <label className="personalization-field">
      <span className="personalization-field-label">
        {label}
        {required && <span aria-hidden="true" className="required-mark"> *</span>}
      </span>
      {children}
      {hint && <span className="personalization-hint">{hint}</span>}
      {error && <span className="personalization-error">{error}</span>}
    </label>
  )
}

export function TagInput({
  label,
  onChange,
  placeholder,
  required = false,
  tags = [],
  error,
}) {
  const addTag = (rawValue) => {
    const tag = rawValue.trim().replace(/,$/, '')
    if (!tag || tags.some((item) => item.toLocaleLowerCase() === tag.toLocaleLowerCase())) {
      return
    }

    onChange([...tags, tag])
  }

  return (
    <PersonalizationField error={error} label={label} required={required}>
      <div className="personalization-tag-control">
        <div className="personalization-tag-list">
          {tags.map((tag) => (
            <span className="personalization-tag" key={tag}>
              {tag}
              <button
                aria-label={`Remove ${tag}`}
                onClick={() => onChange(tags.filter((item) => item !== tag))}
                type="button"
              >
                <X aria-hidden="true" size={13} />
              </button>
            </span>
          ))}
          <input
            aria-label={label}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ',') {
                event.preventDefault()
                addTag(event.currentTarget.value)
                event.currentTarget.value = ''
              }
            }}
            onBlur={(event) => {
              if (event.currentTarget.value.trim()) {
                addTag(event.currentTarget.value)
                event.currentTarget.value = ''
              }
            }}
            placeholder={placeholder || 'Type and press Enter'}
            type="text"
          />
        </div>
      </div>
    </PersonalizationField>
  )
}

export function PersonalizationSection({
  children,
  complete,
  description,
  defaultOpen = false,
  id,
  number,
  required,
  title,
}) {
  return (
    <details
      className="card personalization-section"
      id={id}
      {...(defaultOpen ? { open: true } : {})}
    >
      <summary className="personalization-section-summary">
        <span aria-hidden="true" className="personalization-section-number">
          {number}
        </span>
        <span className="personalization-section-heading">
          <span className="personalization-section-title">
            {title}
            {required && <span className="personalization-required">Required</span>}
          </span>
          <span className="personalization-section-description">{description}</span>
        </span>
        <span
          className={`personalization-completion${complete ? ' personalization-completion--complete' : ''}${required ? '' : ' personalization-completion--optional'}`}
        >
          {required ? (complete ? 'Complete' : 'Incomplete') : 'Optional'}
        </span>
      </summary>
      <div className="personalization-section-content">{children}</div>
    </details>
  )
}
