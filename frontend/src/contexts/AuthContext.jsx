import { useCallback, useEffect, useMemo, useState } from "react";
import AuthContext from "./authContextInstance";
import authService from "../services/authService";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionError, setSessionError] = useState("");

  const establishSession = useCallback((authenticatedUser) => {
    setSessionError("");
    setUser(authenticatedUser);
  }, []);

  const clearSession = useCallback(() => {
    setUser(null);
    setSessionError("");
  }, []);

  const refreshSession = useCallback(async () => {
    setIsLoading(true);
    setSessionError("");
    try {
      const { user: authenticatedUser } = await authService.getCurrentUser();
      establishSession(authenticatedUser);
    } catch (error) {
      clearSession();
      if (error.response?.status !== 401 && error.response?.data?.code !== "ACCOUNT_SUSPENDED") {
        setSessionError("Unable to verify your session. Check your connection and retry.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [clearSession, establishSession]);

  useEffect(() => {
    let isMounted = true;
    const handleInvalidSession = () => {
      if (isMounted) {
        clearSession();
      }
    };
    window.addEventListener("portal:auth-invalid", handleInvalidSession);
    authService
      .getCurrentUser()
      .then(({ user: authenticatedUser }) => {
        if (isMounted) {
          establishSession(authenticatedUser);
        }
      })
      .catch((error) => {
        if (!isMounted) {
          return;
        }
        clearSession();
        if (
          error.response?.status !== 401 &&
          error.response?.data?.code !== "ACCOUNT_SUSPENDED"
        ) {
          setSessionError(
            "Unable to verify your session. Check your connection and retry.",
          );
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
      window.removeEventListener("portal:auth-invalid", handleInvalidSession);
    };
  }, [clearSession, establishSession]);

  const login = useCallback(async (credentials) => {
    const { user: authenticatedUser } = await authService.login(credentials);
    establishSession(authenticatedUser);
    return authenticatedUser;
  }, [establishSession]);

  const register = useCallback(
    (details) => authService.register(details),
    [],
  );

  const registerOrganization = useCallback(
    (details) => authService.registerOrganization(details),
    [],
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      sessionError,
      establishSession,
      clearSession,
      refreshSession,
      login,
      register,
      registerOrganization,
      logout,
    }),
    [
      user,
      isLoading,
      sessionError,
      establishSession,
      clearSession,
      refreshSession,
      login,
      register,
      registerOrganization,
      logout,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
