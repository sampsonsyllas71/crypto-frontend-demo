import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { apiFetch, parseJson } from "../lib/api";
import { clearProfile, setProfile } from "../utils/profile";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
};

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  setUserFromAuthResponse: (user: AuthUser) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function mapUser(raw: Record<string, unknown>): AuthUser | null {
  const id = raw.id ?? raw._id;
  const name = raw.name;
  const email = raw.email;
  if (typeof id !== "string" && typeof id !== "number") return null;
  if (typeof name !== "string" || typeof email !== "string") return null;
  return {
    id: String(id),
    name,
    email,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await apiFetch("/profile");
      const data = await parseJson<{ success?: boolean; user?: Record<string, unknown> }>(res);
      if (!res.ok || !data.success || !data.user) {
        setUser(null);
        return;
      }
      const next = mapUser(data.user);
      setUser(next);
      if (next) {
        setProfile({ name: next.name, email: next.email });
      }
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      await refreshUser();
      if (!cancelled) setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshUser]);

  const logout = useCallback(async () => {
    try {
      await apiFetch("/logout", { method: "POST" });
    } catch {
      /* ignore */
    }
    clearProfile();
    setUser(null);
  }, []);

  const setUserFromAuthResponse = useCallback((u: AuthUser) => {
    setUser(u);
    setProfile({ name: u.name, email: u.email });
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      refreshUser,
      logout,
      setUserFromAuthResponse,
    }),
    [user, loading, refreshUser, logout, setUserFromAuthResponse]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
