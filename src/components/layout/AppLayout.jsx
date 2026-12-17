import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Header } from './Header'
import { MainContent } from './MainContent'
import { Sidebar } from './Sidebar'

export function AppLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)

  const toggleSidebar = () => {
    if (window.matchMedia('(max-width: 900px)').matches) {
      setIsMobileNavOpen((open) => !open)
      return
    }

    setIsCollapsed((collapsed) => !collapsed)
  }

  return (
    <div className="app-shell">
      <Sidebar
        isCollapsed={isCollapsed}
        isMobileOpen={isMobileNavOpen}
        onNavigate={() => setIsMobileNavOpen(false)}
        onToggleCollapse={() => setIsCollapsed((collapsed) => !collapsed)}
      />
      {isMobileNavOpen && (
        <button
          aria-label="Close navigation menu"
          className="mobile-nav-backdrop"
          onClick={() => setIsMobileNavOpen(false)}
          type="button"
        />
      )}
      <div className={`app-main${isCollapsed ? ' app-main--expanded' : ''}`}>
        <Header onMenuClick={toggleSidebar} />
        <MainContent>
          <Outlet />
        </MainContent>
      </div>
    </div>
  )
}
