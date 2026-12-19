import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { io } from "socket.io-client";
import { API_ENDPOINTS } from "../../../services/api/apiEndpoints";
import { axiosInstance } from "../../../services/api/axiosInstance";
import { WhatsappContext } from "./WhatsappContext.js";

const normalizeStatus = (value) => value.toUpperCase().replaceAll("-", "_");

export function WhatsappProvider({ children }) {
  const [qrCode, setQrCode] = useState("");
  const [status, setStatus] = useState("INITIALIZING");
  const [statusLoaded, setStatusLoaded] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);
  const [statusError, setStatusError] = useState("");
  const [socketError, setSocketError] = useState("");
  const socketStatusRevision = useRef(0);
  const socketRef = useRef(null);
  const subscribeToChatState = useCallback((listener) => {
    const socket = socketRef.current;
    if (!socket) {
      return () => {};
    }

    socket.on("chat-ai-state", listener);
    return () => socket.off("chat-ai-state", listener);
  }, []);

  const refreshStatus = useCallback(async (signal) => {
    const revision = socketStatusRevision.current;

    try {
      const { data } = await axiosInstance.get(API_ENDPOINTS.whatsappStatus, {
        signal,
      });

      if (typeof data?.status !== "string") {
        throw new Error("The WhatsApp status response was invalid.");
      }

      if (socketStatusRevision.current === revision) {
        const nextStatus = normalizeStatus(data.status);
        setStatus(nextStatus);
        setStatusError(
          typeof data.error === "string" ? data.error : "",
        );
        if (nextStatus !== "QR_REQUIRED") {
          setQrCode("");
        }
      }
    } catch (error) {
      if (signal?.aborted) {
        return;
      }

      setStatusError(
        error.response?.data?.message ||
          error.message ||
          "Unable to load WhatsApp connection status.",
      );
    } finally {
      if (!signal?.aborted) {
        setStatusLoaded(true);
      }
    }
  }, []);

  const reconnect = useCallback(async () => {
    setStatusError("");

    try {
      const { data } = await axiosInstance.post(API_ENDPOINTS.whatsappConnect);

      if (typeof data?.status !== "string") {
        throw new Error("The WhatsApp connection response was invalid.");
      }

      setStatus(normalizeStatus(data.status));
      setStatusLoaded(true);
    } catch (error) {
      setStatusError(
        error.response?.data?.message ||
          error.message ||
          "Unable to reconnect WhatsApp.",
      );
    }
  }, []);

  useEffect(() => {
    const apiBaseUrl = axiosInstance.defaults.baseURL;
    const socketUrl = new URL(
      apiBaseUrl || window.location.origin,
      window.location.origin,
    ).origin;
    const socket = io(socketUrl);
    socketRef.current = socket;
    const controller = new AbortController();

    const handleQr = (payload) => {
      const qr = typeof payload === "string" ? payload : payload?.qr;

      if (typeof qr !== "string" || !qr.trim()) {
        setSocketError("The server sent an invalid WhatsApp QR code.");
        return;
      }

      socketStatusRevision.current += 1;
      setStatusError(
        typeof payload.error === "string" ? payload.error : "",
      );
      setQrCode(qr);
      setSocketError("");
      setStatus("QR_REQUIRED");
      setStatusLoaded(true);
    };
    const handleStatus = (payload) => {
      if (typeof payload?.status !== "string") {
        setSocketError("The server sent an invalid WhatsApp status.");
        return;
      }

      setStatusError("");
      setSocketError("");
      socketStatusRevision.current += 1;
      const nextStatus = normalizeStatus(payload.status);
      setStatus(nextStatus);
      setStatusLoaded(true);

      if (nextStatus !== "QR_REQUIRED") {
        setQrCode("");
      }
    };
    const handleConnect = () => {
      setSocketConnected(true);
      setSocketError("");
    };
    const handleDisconnect = () => setSocketConnected(false);
    const handleConnectError = (error) => {
      setSocketConnected(false);
      setSocketError(
        `Unable to connect to the Socket.IO server (${error.message}). Check the backend connection and VITE_API_BASE_URL configuration.`,
      );
    };

    socket.on("whatsapp-qr", handleQr);
    socket.on("whatsapp-status", handleStatus);
    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("connect_error", handleConnectError);
    Promise.resolve().then(() => {
      if (!controller.signal.aborted) {
        refreshStatus(controller.signal);
      }
    });

    return () => {
      controller.abort();
      socketRef.current = null;
      socket.off("whatsapp-qr", handleQr);
      socket.off("whatsapp-status", handleStatus);
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("connect_error", handleConnectError);
      socket.disconnect();
    };
  }, [refreshStatus]);

  const connectionError = statusError || socketError;

  const value = useMemo(
    () => ({
      connectionError,
      isLoggedIn: status === "CONNECTED",
      isInitializing:
        !statusLoaded ||
        status === "INITIALIZING" ||
        status === "AUTHENTICATED",
      qrCode,
      reconnect,
      refreshStatus,
      requiresQr: status === "QR_REQUIRED",
      socketConnected,
      subscribeToChatState,
      status,
      statusLoaded,
    }),
    [
      connectionError,
      qrCode,
      reconnect,
      refreshStatus,
      socketConnected,
      subscribeToChatState,
      status,
      statusLoaded,
    ],
  );

  return (
    <WhatsappContext.Provider value={value}>
      {children}
    </WhatsappContext.Provider>
  );
}
