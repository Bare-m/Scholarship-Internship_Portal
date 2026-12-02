import { useCallback, useEffect, useMemo, useState } from "react";
import FavoritesContext from "./favoritesContextInstance";
import accountService from "../services/accountService";
import useAuth from "../hooks/useAuth";

function getErrorMessage(error) {
  return (
    error.response?.data?.message ||
    error.message ||
    "Unable to load your favorites."
  );
}

export function FavoritesProvider({ children }) {
  const { user } = useAuth();
  const studentId = user?.role === "student" ? user.id : null;
  const [state, setState] = useState({
    userId: null,
    favorites: [],
    error: "",
  });
  const hasLoaded = state.userId === studentId;
  const favorites = useMemo(
    () => (hasLoaded ? state.favorites : []),
    [hasLoaded, state.favorites],
  );
  const error = hasLoaded ? state.error : "";
  const isLoading = Boolean(studentId) && !hasLoaded;

  useEffect(() => {
    let active = true;
    if (!studentId) {
      return () => {
        active = false;
      };
    }

    accountService
      .getFavorites()
      .then((items) => {
        if (active) {
          setState({ userId: studentId, favorites: items, error: "" });
        }
      })
      .catch((requestError) => {
        if (active) {
          setState({
            userId: studentId,
            favorites: [],
            error: getErrorMessage(requestError),
          });
        }
      });

    return () => {
      active = false;
    };
  }, [studentId]);

  const refreshFavorites = useCallback(async () => {
    try {
      const items = await accountService.getFavorites();
      setState({ userId: studentId, favorites: items, error: "" });
      return items;
    } catch (requestError) {
      setState({
        userId: studentId,
        favorites: [],
        error: getErrorMessage(requestError),
      });
      throw requestError;
    }
  }, [studentId]);

  const addFavorite = useCallback(async (opportunityId) => {
    const favorite = await accountService.addFavorite(opportunityId);
    setState((current) => ({
      userId: studentId,
      favorites:
        current.userId === studentId &&
        current.favorites.some((item) => item.opportunityId === opportunityId)
          ? current.favorites
          : [favorite, ...(current.userId === studentId ? current.favorites : [])],
      error: "",
    }));
    return favorite;
  }, [studentId]);

  const removeFavorite = useCallback(async (opportunityId) => {
    await accountService.removeFavorite(opportunityId);
    setState((current) => ({
      userId: studentId,
      favorites:
        current.userId === studentId
          ? current.favorites.filter((item) => item.opportunityId !== opportunityId)
          : [],
      error: "",
    }));
  }, [studentId]);

  const value = useMemo(
    () => ({
      favorites,
      isLoading,
      error,
      refreshFavorites,
      addFavorite,
      removeFavorite,
    }),
    [
      favorites,
      isLoading,
      error,
      refreshFavorites,
      addFavorite,
      removeFavorite,
    ],
  );

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}
