import { MessageCircle, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { APP_CONFIG } from '../../constants/appConfig'
import { NAVIGATION_ITEMS } from '../../constants/navigation'
import { useWhatsapp } from '../../features/auth/hooks/useWhatsapp'

export function Sidebar({
  isCollapsed,
  isMobileOpen,
  onNavigate,
  onToggleCollapse,
}) {
  const { isLoggedIn, status } = useWhatsapp()
  const statusLabel = isLoggedIn
    ? 'WhatsApp connected'
    : status.replaceAll('_', ' ').toLowerCase()

  return (
    <aside
      aria-label="Main navigation"
      className={[
        'sidebar',
        isCollapsed ? 'sidebar--collapsed' : '',
        isMobileOpen ? 'sidebar--mobile-open' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="sidebar-brand">
        <span aria-hidden="true" className="brand-mark">
          <MessageCircle size={20} strokeWidth={2.2} />
        </span>
        {!isCollapsed && <span className="brand-name">{APP_CONFIG.name}</span>}
      </div>

      <div className="sidebar-section-label">
        {!isCollapsed && <span>Workspace</span>}
      </div>

      <nav className="sidebar-nav">
        {NAVIGATION_ITEMS.map(({ icon: Icon, label, path }) => (
          <NavLink
            aria-label={label}
            className={({ isActive }) =>
              `nav-link${isActive ? ' nav-link--active' : ''}`
            }
            key={path}
            onClick={onNavigate}
            title={isCollapsed ? label : undefined}
            to={path}
          >
            <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
            {!isCollapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <span className={`status-indicator${isLoggedIn ? ' status-indicator--connected' : ''}`} />
        {!isCollapsed && <span>{statusLabel}</span>}
      </div>
      <button
        aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="sidebar-collapse-button"
        onClick={onToggleCollapse}
        type="button"
      >
        {isCollapsed ? (
          <PanelLeftOpen size={15} />
        ) : (
          <PanelLeftClose size={15} />
        )}
      </button>
    </aside>
  )
}
