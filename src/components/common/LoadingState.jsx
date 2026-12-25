import { LoadingDots } from './LoadingDots'

export function LoadingState({ label = 'Loading' }) {
  return (
    <div aria-live="polite" className="state-message">
      <LoadingDots />
      <span>{label}</span>
    </div>
  )
}
