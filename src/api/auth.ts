import { api } from "./client";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
}

export interface UserMe {
  id: string;
  email: string;
  name?: string;
  is_active?: boolean;
}

export const authService = {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    // OAuth2PasswordRequestForm espera form-urlencoded com "username" e "password"
    const formData = new URLSearchParams();
    formData.append("username", payload.email);
    formData.append("password", payload.password);

    const response = await api.post<LoginResponse>("/api/v1/auth/login", formData, {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });
    return response.data;
  },

  async getMe(): Promise<UserMe> {
    const response = await api.get<UserMe>("/api/v1/auth/me");
    return response.data;
  },
};