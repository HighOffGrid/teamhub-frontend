import { createContext } from "react";
import type { UserMe } from "../api/auth";

interface AuthContextType {
  user: UserMe | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);