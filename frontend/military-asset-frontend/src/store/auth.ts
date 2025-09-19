import { create } from "zustand";
import api from "../api/client";

type User = { id: string; email: string; roles: string[]; baseId?: string | null };

type AuthState = {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};

export const useAuth = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem("access_token"),
  async login(email, password) {
    const { data } = await api.post("/auth/login", { email, password });
    const token = data.access_token || data.accessToken; // support both
    localStorage.setItem("access_token", token);
    set({ token, user: data.user ?? null });
  },
  logout() {
    localStorage.removeItem("access_token");
    set({ token: null, user: null });
  },
}));
