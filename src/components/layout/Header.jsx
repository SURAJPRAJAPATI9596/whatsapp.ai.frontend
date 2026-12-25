import { Menu } from "lucide-react";

export function Header({ onMenuClick }) {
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
    </header>
  );
}
