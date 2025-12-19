import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export interface AuthUser {
  id: string;
  email: string;
  role: "admin" | "manager";
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  token: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, role?: string) => Promise<void>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ✅ IMPORTANT: must point to backend
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:5000/api";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore auth on refresh
  useEffect(() => {
    const storedToken = localStorage.getItem("authToken");
    const storedUser = localStorage.getItem("authUser");

    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.clear();
      }
    }

    setLoading(false);
  }, []);

  // -------------------- SIGN IN --------------------
  const signIn = async (email: string, password: string) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const text = await res.text(); // 👈 CRITICAL FIX

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      console.error("❌ Backend did not return JSON:", text);
      throw new Error("Backend error: Invalid response");
    }

    if (!res.ok) {
      throw new Error(data.error || "Login failed");
    }

    setToken(data.token);
    setUser(data.user);

    localStorage.setItem("authToken", data.token);
    localStorage.setItem("authUser", JSON.stringify(data.user));
  };

  // -------------------- SIGN UP --------------------
  const signUp = async (
    email: string,
    password: string,
    role: string = "admin"
  ) => {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, role }),
    });

    const text = await res.text(); // 👈 CRITICAL FIX

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      console.error("❌ Backend did not return JSON:", text);
      throw new Error("Backend error: Invalid response");
    }

    if (!res.ok) {
      throw new Error(data.error || "Registration failed");
    }

    setToken(data.token);
    setUser(data.user);

    localStorage.setItem("authToken", data.token);
    localStorage.setItem("authUser", JSON.stringify(data.user));
  };

  // -------------------- SIGN OUT --------------------
  const signOut = () => {
    setUser(null);
    setToken(null);
    localStorage.clear();
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, token, signIn, signUp, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
