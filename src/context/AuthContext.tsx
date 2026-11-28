import React, { createContext, useContext, useEffect, useState } from "react";
import { authService, type UserMe } from "../api/auth";
import { api } from "../api/client";

interface AuthContextType {
  user: UserMe | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<UserMe | null>(null);
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("access_token")
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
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
        setToken(data.access_token);
      } catch {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        setToken(null);
      }
    }

    if (currentToken) {
      try {
        const userData = await authService.getMe();
        setUser(userData);
      } catch (error) {
        console.error("Falha ao recuperar dados da sessão:", error);
      }
    }

    setIsLoading(false);
  }

  loadUser();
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

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth deve ser utilizado dentro de um AuthProvider");
  }

  return context;
};