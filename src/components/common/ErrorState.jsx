import { CircleAlert } from 'lucide-react'

export function ErrorState({
  title = 'Something went wrong',
  description = 'Please try again in a moment.',
}) {
  return (
    <div aria-live="assertive" className="state-message state-message--error">
      <CircleAlert aria-hidden="true" size={20} />
      <div>
        <strong>{title}</strong>
        <p>{description}</p>
      </div>
    </div>
  )
}
