import {
  LoaderCircle,
  LogOut,
  MessageCircle,
  Monitor,
  MoonStar,
  PanelLeftClose,
  PanelLeftOpen,
  SunMedium,
} from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useTheme } from "../../app/providers/theme";
import { APP_CONFIG } from "../../constants/appConfig";
import { NAVIGATION_ITEMS } from "../../constants/navigation";
import { useAuth } from "../../features/auth/hooks/useAuth";
import { useWhatsapp } from "../../features/auth/hooks/useWhatsapp";

const THEME_OPTIONS = [
  { value: "light", label: "Light", icon: SunMedium },
  { value: "dark", label: "Dark", icon: MoonStar },
  { value: "system", label: "System", icon: Monitor },
];

export function Sidebar({
  isCollapsed,
  isMobileOpen,
  onNavigate,
  onToggleCollapse,
}) {
  const { effectiveTheme, setThemeMode, themeMode } = useTheme();
  const { connectionError, isInitializing, isLoggedIn, status } = useWhatsapp();
  const { logout: logoutAccount, user } = useAuth();
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const navigate = useNavigate();
  const accountName =
    user?.displayName?.trim() || user?.email || "Your account";
  const accountInitial = accountName.slice(0, 1).toUpperCase();
  const statusLabel = isLoggedIn
    ? "WhatsApp connected"
    : connectionError
      ? "connection needs attention"
      : isInitializing
        ? "checking WhatsApp connection"
        : status === "QR_REQUIRED"
          ? "QR code ready to scan"
          : status.replaceAll("_", " ").toLowerCase();
  const statusModifier = isLoggedIn
    ? " status-indicator--connected"
    : status === "AUTH_FAILURE" || connectionError
      ? " status-indicator--error"
      : isInitializing || status === "QR_REQUIRED"
        ? " status-indicator--pending"
        : "";
  const ThemeIcon = effectiveTheme === "dark" ? MoonStar : SunMedium;

  const handleAccountLogout = async () => {
    setIsSigningOut(true);
    try {
      await logoutAccount();
      toast.success("Signed out.");
    } catch (error) {
      toast.error(
        error.message ||
          "Signed out locally; the server session could not be revoked.",
      );
    } finally {
      setIsSigningOut(false);
      navigate("/login", { replace: true });
    }
  };

  return (
    <aside
      aria-label="Main navigation"
      className={[
        "sidebar",
        isCollapsed ? "sidebar--collapsed" : "",
        isMobileOpen ? "sidebar--mobile-open" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="sidebar-brand">
        <span aria-hidden="true" className="brand-mark">
          <MessageCircle size={20} strokeWidth={2.2} />
        </span>
        {!isCollapsed && <span className="brand-name">{APP_CONFIG.name}</span>}
      </div>

      <div className="sidebar-section-label">
        <span>Workspace</span>
      </div>

      <nav className="sidebar-nav">
        {NAVIGATION_ITEMS.map(({ icon: Icon, label, path }) => (
          <NavLink
            aria-label={label}
            className={({ isActive }) =>
              `nav-link${isActive ? " nav-link--active" : ""}`
            }
            key={path}
            onClick={onNavigate}
            title={isCollapsed ? label : undefined}
            to={path}
          >
            <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <Link
          aria-label={`${accountName}. WhatsApp ${statusLabel}. Manage connection.`}
          className="sidebar-account"
          onClick={onNavigate}
          title={`${accountName} · ${statusLabel}`}
          to="/whatsapp/connect"
        >
          <span aria-hidden="true" className="user-avatar user-avatar--sidebar">
            {accountInitial}
          </span>
          <span className="sidebar-account-copy">
            <strong>{accountName}</strong>
            <small>{statusLabel}</small>
          </span>
          <span
            aria-hidden="true"
            className={`status-indicator${statusModifier}`}
          />
        </Link>
        <div className="sidebar-bottom-actions">
          <div className="theme-toggle-wrap">
            <button
              aria-expanded={isThemeMenuOpen}
              aria-label="Choose appearance"
              className="sidebar-theme-trigger"
              onClick={() => setIsThemeMenuOpen((open) => !open)}
              title={`Appearance: ${themeMode}`}
              type="button"
            >
              <ThemeIcon aria-hidden="true" size={17} />
              <span>Appearance</span>
            </button>
            {isThemeMenuOpen && (
              <div className="theme-menu sidebar-theme-menu" role="menu">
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
          <button
            aria-label={isSigningOut ? "Signing out" : "Sign out"}
            className="sidebar-logout-button"
            disabled={isSigningOut}
            onClick={handleAccountLogout}
            title={isSigningOut ? "Signing out…" : "Sign out"}
            type="button"
          >
            {isSigningOut ? (
              <LoaderCircle aria-hidden="true" className="spin" size={17} />
            ) : (
              <LogOut aria-hidden="true" size={17} />
            )}
            <span></span>
          </button>
          <button
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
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
        </div>
      </div>
    </aside>
  );
}
