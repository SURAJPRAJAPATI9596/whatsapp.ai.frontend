import { Spinner } from '../ui/Spinner'

export function LoadingState({ label = 'Loading' }) {
  return (
    <div aria-live="polite" className="state-message">
      <Spinner />
      <span>{label}</span>
    </div>
  )
}
