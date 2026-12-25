import {
  LoaderCircle,
  LogOut,
  Monitor,
  MoonStar,
  PanelLeftClose,
  PanelLeftOpen,
  SunMedium,
} from "lucide-react";
import { useEffect, useState } from "react";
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
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  useEffect(() => {
    if (!showLogoutConfirm) return undefined;
    const handleEscape = (event) => {
      if (event.key === "Escape") setShowLogoutConfirm(false);
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [showLogoutConfirm]);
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
    setShowLogoutConfirm(false);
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
        <span aria-hidden="true" className="brand-mark brand-mark--logo">
          <img
            alt=""
            className="brand-logo-image"
            src="/brandLogo.png"
          />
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
            onClick={() => setShowLogoutConfirm(true)}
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
{showLogoutConfirm && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(0, 0, 0, 0.5)",
          }}
          onClick={() => setShowLogoutConfirm(false)}
        >
          <div
            style={{
              background: "var(--color-surface)",
              borderRadius: "16px",
              padding: "24px",
              maxWidth: "320px",
              width: "90%",
              boxShadow: "0 8px 32px rgba(0, 0, 0, 0.2)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3
              style={{
                margin: "0 0 8px",
                fontSize: "16px",
                fontWeight: 600,
                color: "var(--color-text)",
              }}
            >
              Sign out?
            </h3>
            <p
              style={{
                margin: "0 0 20px",
                fontSize: "13px",
                color: "var(--color-text-muted)",
                lineHeight: 1.5,
              }}
            >
              Are you sure you want to sign out of your account?
            </p>
            <div
              style={{
                display: "flex",
                gap: "8px",
                justifyContent: "flex-end",
              }}
            >
              <button
                style={{
                  padding: "8px 16px",
                  borderRadius: "10px",
                  border: "1px solid var(--color-border)",
                  background: "var(--color-surface)",
                  color: "var(--color-text)",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
                onClick={() => setShowLogoutConfirm(false)}
                type="button"
              >
                Cancel
              </button>
              <button
                style={{
                  padding: "8px 16px",
                  borderRadius: "10px",
                  border: "none",
                  background: "var(--color-danger)",
                  color: "white",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
                onClick={handleAccountLogout}
                type="button"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
