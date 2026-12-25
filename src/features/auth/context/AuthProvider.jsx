import { useCallback, useEffect, useMemo, useState } from "react";
import { axiosInstance } from "../../../services/api/axiosInstance";
import { API_ENDPOINTS } from "../../../services/api/apiEndpoints";
import { AuthContext } from "./AuthContext";

const TOKEN_KEY = "conversa-access-token";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => window.sessionStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [authError, setAuthError] = useState("");
  const [isLoading, setIsLoading] = useState(Boolean(token));

  useEffect(() => {
    if (!token) {
      return undefined;
    }

    const controller = new AbortController();
    axiosInstance
      .get(API_ENDPOINTS.authMe, { signal: controller.signal })
      .then(({ data }) => {
        if (data?.success !== true || !data.user?.id) {
          throw new Error("The account response was invalid.");
        }
        setAuthError("");
        setUser(data.user);
      })
      .catch((error) => {
        if (controller.signal.aborted) {
          return;
        }
        if ([401, 403].includes(error.response?.status)) {
          window.sessionStorage.removeItem(TOKEN_KEY);
          setIsLoading(false);
          setToken(null);
        }
        setUser(null);
        setAuthError(
          error.response?.data?.message ||
            error.message ||
            "Unable to verify your account session.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [token]);

  useEffect(() => {
    const handleExpiredSession = () => {
      window.sessionStorage.removeItem(TOKEN_KEY);
      setToken(null);
      setUser(null);
      setAuthError("Your session expired. Please sign in again.");
      setIsLoading(false);
    };
    window.addEventListener("conversa:session-expired", handleExpiredSession);
    return () =>
      window.removeEventListener("conversa:session-expired", handleExpiredSession);
  }, []);

  const acceptAuthResult = useCallback((data) => {
    if (
      data?.success !== true ||
      typeof data.token !== "string" ||
      !data.user?.id
    ) {
      throw new Error(data?.message || "The account response was invalid.");
    }
    window.sessionStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setUser(data.user);
    setAuthError("");
    setIsLoading(false);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const { data } = await axiosInstance.post(
        API_ENDPOINTS.authLogin,
        credentials,
      );
      acceptAuthResult(data);
      return data.user;
    },
    [acceptAuthResult],
  );

  const register = useCallback(
    async (account) => {
      const { data } = await axiosInstance.post(
        API_ENDPOINTS.authRegister,
        account,
      );
      acceptAuthResult(data);
      return data.user;
    },
    [acceptAuthResult],
  );

  const logout = useCallback(async () => {
    try {
      if (token) {
        await axiosInstance.post(API_ENDPOINTS.authLogout);
      }
    } finally {
      window.sessionStorage.removeItem(TOKEN_KEY);
      setToken(null);
      setUser(null);
      setIsLoading(false);
    }
  }, [token]);

  const value = useMemo(
    () => ({
      isAuthenticated: Boolean(user && token),
      authError,
      isLoading,
      login,
      logout,
      register,
      token,
      user,
    }),
    [authError, isLoading, login, logout, register, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
