import {
  LogIn,
  LogOut,
  LoaderCircle,
  Menu,
  MessageCircle,
  MoonStar,
  Monitor,
  Search,
  SunMedium,
} from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import { useTheme } from "../../app/providers/theme";
import { useWhatsapp } from "../../features/auth/hooks/useWhatsapp";

const THEME_OPTIONS = [
  { value: "light", label: "Light", icon: SunMedium },
  { value: "dark", label: "Dark", icon: MoonStar },
  { value: "system", label: "System", icon: Monitor },
];

export function Header({ onMenuClick }) {
  const { effectiveTheme, setThemeMode, themeMode } = useTheme();
  const { isLoggedIn, isLoggingOut, logout, status } = useWhatsapp();
  const navigate = useNavigate();
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
  const statusLabel = isLoggedIn
    ? "WhatsApp connected"
    : status === "QR_REQUIRED"
      ? "QR code required"
      : status.replaceAll("_", " ").toLowerCase();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("WhatsApp logged out.");
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(error.message || "Unable to log out from WhatsApp.");
    }
  };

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

        <span
          className={`header-connection-status${isLoggedIn ? " header-connection-status--connected" : ""}`}
          title={statusLabel}
        >
          <span aria-hidden="true" className="header-connection-dot" />
          <span>{statusLabel}</span>
        </span>

        <div className="theme-toggle-wrap">
          <button
            aria-label="Toggle theme menu"
            className="icon-button theme-toggle-trigger"
            onClick={() => setIsThemeMenuOpen((open) => !open)}
            type="button"
          >
            {effectiveTheme === "dark" ? (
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
                  className={`theme-option${themeMode === value ? " theme-option--active" : ""}`}
                  key={value}
                  onClick={() => {
                    setThemeMode(value);
                    setIsThemeMenuOpen(false);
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

        {isLoggedIn || isLoggingOut ? (
          <>
            <div className="profile-pill">
              <span
                aria-label="WhatsApp account connected"
                className="user-avatar"
              >
                <MessageCircle aria-hidden="true" size={15} />
              </span>
              <span className="profile-name">WhatsApp</span>
            </div>
            <button
              aria-label="Log out from WhatsApp"
              className="icon-button logout-button"
              disabled={isLoggingOut}
              onClick={handleLogout}
              title={isLoggingOut ? "Logging out…" : "Log out from WhatsApp"}
              type="button"
            >
              {isLoggingOut ? (
                <LoaderCircle aria-hidden="true" className="spin" size={17} />
              ) : (
                <LogOut aria-hidden="true" size={18} />
              )}
            </button>
          </>
        ) : (
          <Link
            aria-label="Log in with WhatsApp"
            className="icon-button login-button"
            title="Log in with WhatsApp"
            to="/login"
          >
            <LogIn aria-hidden="true" size={18} />
          </Link>
        )}
      </div>
    </header>
  );
}
