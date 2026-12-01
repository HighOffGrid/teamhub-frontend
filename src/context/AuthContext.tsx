import React, { useEffect, useState } from "react";
import { authService, type UserMe } from "../api/auth";
import { api } from "../api/client";
import { AuthContext } from "./auth-context";

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<UserMe | null>(null);
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("access_token")
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let cancelled = false;

    async function loadUser() {
      let currentToken = localStorage.getItem("access_token");
      const refreshToken = localStorage.getItem("refresh_token");

      if (!currentToken && refreshToken) {
        try {
          const { data } = await api.post("/api/v1/auth/refresh", {
            refresh_token: refreshToken,
          });
          localStorage.setItem("access_token", data.access_token);
          localStorage.setItem("refresh_token", data.refresh_token);
          currentToken = data.access_token;

          if (!cancelled) {
            setToken(data.access_token);
          }
        } catch {
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");

          if (!cancelled) {
            setToken(null);
          }
        }
      }

      if (currentToken) {
        try {
          const userData = await authService.getMe();

          if (!cancelled) {
            setUser(userData);
          }
        } catch (error) {
          console.error("Falha ao recuperar dados da sessão:", error);
        }
      }

      if (!cancelled) {
        setIsLoading(false);
      }
    }

    loadUser();

    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (email: string, password: string) => {
    const data = await authService.login({ email, password });

    localStorage.setItem("access_token", data.access_token);
    localStorage.setItem("refresh_token", data.refresh_token);

    setToken(data.access_token);

    const me = await authService.getMe();
    setUser(me);
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem("refresh_token");

    if (refreshToken) {
      try {
        await authService.logout(refreshToken);
      } catch (error) {
        console.error("Falha ao revogar refresh token:", error);
      }
    }

    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");

    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};