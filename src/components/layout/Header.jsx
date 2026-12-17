import {
  Menu,
  MoonStar,
  Monitor,
  Search,
  SunMedium,
} from 'lucide-react'
import { useState } from 'react'
import { useTheme } from '../../app/providers/theme'

const THEME_OPTIONS = [
  { value: 'light', label: 'Light', icon: SunMedium },
  { value: 'dark', label: 'Dark', icon: MoonStar },
  { value: 'system', label: 'System', icon: Monitor },
]

export function Header({ onMenuClick }) {
  const { effectiveTheme, setThemeMode, themeMode } = useTheme()
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false)

  return (
    <header className="app-header">
      <div className="header-start">
        <button
          aria-label="Toggle navigation"
          className="icon-button menu-button"
          onClick={onMenuClick}
          type="button"
        >
          <Menu aria-hidden="true" size={19} />
        </button>
        <div className="header-context">
          <span className="header-context-label">Personal workspace</span>
          <span className="header-context-divider">/</span>
          <span className="header-context-current">Assistant</span>
        </div>
      </div>
      <div className="header-end">
        <button
          aria-label="Search (coming soon)"
          className="icon-button search-button"
          disabled
          title="Search coming soon"
          type="button"
        >
          <Search aria-hidden="true" size={18} />
        </button>

        <div className="theme-toggle-wrap">
          <button
            aria-label="Toggle theme menu"
            className="icon-button theme-toggle-trigger"
            onClick={() => setIsThemeMenuOpen((open) => !open)}
            type="button"
          >
            {effectiveTheme === 'dark' ? (
              <MoonStar aria-hidden="true" size={18} />
            ) : (
              <SunMedium aria-hidden="true" size={18} />
            )}
          </button>

          {isThemeMenuOpen && (
            <div className="theme-menu" role="menu">
              {THEME_OPTIONS.map(({ icon: Icon, label, value }) => (
                <button
                  aria-pressed={themeMode === value}
                  className={`theme-option${themeMode === value ? ' theme-option--active' : ''}`}
                  key={value}
                  onClick={() => {
                    setThemeMode(value)
                    setIsThemeMenuOpen(false)
                  }}
                  role="menuitemradio"
                  type="button"
                >
                  <Icon aria-hidden="true" size={15} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="profile-pill">
          <span aria-label="Personal workspace" className="user-avatar">
            P
          </span>
          <span className="profile-name">Priya</span>
        </div>
      </div>
    </header>
  )
}
