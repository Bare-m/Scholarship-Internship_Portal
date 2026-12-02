import { useCallback, useMemo, useState } from "react";
import AuthContext from "./authContextInstance";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const establishSession = useCallback((authenticatedUser) => {
    setUser(authenticatedUser);
  }, []);

  const clearSession = useCallback(() => {
    setUser(null);
  }, []);

  const setAuthLoading = useCallback((loading) => {
    setIsLoading(Boolean(loading));
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      establishSession,
      clearSession,
      setAuthLoading,
    }),
    [user, isLoading, establishSession, clearSession, setAuthLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
