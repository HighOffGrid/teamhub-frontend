import { api } from "./client";

export interface UserMe {
  id: string;
  name: string;
  email: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export const authService = {
  async register(payload: {
    name: string;
    email: string;
    password: string;
  }) {
    const response = await api.post("/api/v1/auth/register", payload);
    return response.data;
  },

  async login(payload: { email: string; password: string }) {
    const response = await api.post(
      "/api/v1/auth/login",
      new URLSearchParams({
        username: payload.email,
        password: payload.password,
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );

    return response.data as LoginResponse;
  },

  async refresh(refreshToken: string) {
    const response = await api.post("/api/v1/auth/refresh", {
      refresh_token: refreshToken,
    });

    return response.data as LoginResponse;
  },

  async logout(refreshToken: string) {
    await api.post("/api/v1/auth/logout", {
      refresh_token: refreshToken,
    });
  },

  async getMe() {
    const response = await api.get("/api/v1/users/me");
    return response.data as UserMe;
  },
};