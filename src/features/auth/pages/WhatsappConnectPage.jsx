import { ArrowLeft, CheckCircle2, LoaderCircle, Wifi } from "lucide-react";
import toast from "react-hot-toast";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { useWhatsapp } from "../hooks/useWhatsapp";

export function WhatsappConnectPage() {
  const didAutoConnect = useRef(false);
  const {
    connectionError,
    isInitializing,
    isLoggedIn,
    isLoggingOut,
    logout,
    qrCode,
    reconnect,
    requiresQr,
    status,
    statusLoaded,
  } = useWhatsapp();
  const showQr = requiresQr && qrCode;
  const shouldStartConnection =
    statusLoaded && status === "DISCONNECTED" && !connectionError;

  useEffect(() => {
    if (shouldStartConnection && !didAutoConnect.current) {
      didAutoConnect.current = true;
      reconnect();
    }
  }, [reconnect, shouldStartConnection]);

  const handleWhatsappLogout = async () => {
    didAutoConnect.current = true;
    try {
      await logout();
      toast.success("WhatsApp disconnected.");
    } catch (error) {
      toast.error(error.message || "Unable to disconnect WhatsApp.");
    }
  };

  const statusLabel = {
    AUTH_FAILURE:
      "WhatsApp authentication failed. Please reconnect your account.",
    DISCONNECTED:
      "WhatsApp is disconnected. Check the backend connection and retry.",
  }[status];

  return (
    <main className="login-page">
      <section aria-labelledby="login-title" className="login-card">
        <Link
          aria-label="Back to dashboard"
          className="login-back-link"
          to="/dashboard"
        >
          <ArrowLeft aria-hidden="true" size={17} />
          <span>Back to workspace</span>
        </Link>

        <div className="login-brand-mark" aria-hidden="true">
          <Wifi size={24} />
        </div>
        <p className="page-eyebrow">WHATSAPP CONNECTION</p>
        <h1 className="login-title" id="login-title">
          {isLoggedIn ? "You’re connected" : "Connect your WhatsApp"}
        </h1>
        <p className="login-description">
          {isLoggedIn
            ? "Your WhatsApp account is ready to use with Conversa."
            : requiresQr
              ? "Scan this QR code with WhatsApp on your phone to connect your account."
              : statusLabel || "Checking your WhatsApp connection status."}
        </p>

        {isLoggedIn ? (
          <div className="login-connected" role="status">
            <CheckCircle2 aria-hidden="true" size={21} />
            <span>WhatsApp connected</span>
          </div>
        ) : showQr ? (
          <div className="login-qr-panel">
            <QRCodeSVG
              aria-label="WhatsApp login QR code"
              className="login-qr-code"
              level="M"
              size={240}
              value={qrCode}
            />
          </div>
        ) : (isInitializing && !connectionError) || requiresQr ? (
          <div aria-live="polite" className="login-qr-panel" role="status">
            <div className="login-qr-waiting">
              <LoaderCircle
                aria-hidden="true"
                className="login-spinner"
                size={30}
              />
              <span>
                {requiresQr
                  ? "Waiting for the WhatsApp QR code…"
                  : "Connecting to WhatsApp…"}
              </span>
            </div>
          </div>
        ) : (
          <div
            className={`login-disconnected${status === "AUTH_FAILURE" ? " login-disconnected--error" : ""}`}
            role="status"
          >
            <p>{statusLabel || "WhatsApp is not connected."}</p>
            <button
              className="button button--secondary button--small"
              onClick={reconnect}
              type="button"
            >
              Retry connection
            </button>
          </div>
        )}

        {connectionError && (
          <p className="login-error" role="alert">
            {connectionError}
          </p>
        )}

        {!isLoggedIn && requiresQr && (
          <ol className="login-instructions">
            <li>Open WhatsApp on your phone</li>
            <li>Go to Linked devices and choose Link a device</li>
            <li>Scan the QR code shown above</li>
          </ol>
        )}
        {isLoggedIn && (
          <div className="login-connection-actions">
            <button
              className="button button--secondary button--small"
              disabled={isLoggingOut}
              onClick={handleWhatsappLogout}
              type="button"
            >
              {isLoggingOut && (
                <LoaderCircle
                  aria-hidden="true"
                  className="login-spinner"
                  size={15}
                />
              )}
              {isLoggingOut ? "Disconnecting…" : "Disconnect WhatsApp"}
            </button>
            <Link
              className="button button--primary login-continue"
              to="/dashboard"
            >
              Continue to workspace
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
