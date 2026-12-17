import { MessageSquareText } from 'lucide-react'

export function EmptyState({
  title = 'A fresh start',
  description = 'This area is ready for what comes next.',
}) {
  return (
    <div className="empty-state">
      <span className="empty-state-icon">
        <MessageSquareText aria-hidden="true" size={22} />
      </span>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  )
}
