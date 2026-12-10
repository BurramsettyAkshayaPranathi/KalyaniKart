"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authApi, cartApi } from "@/lib/api";
import { UserSummary } from "@/types";

interface AuthContextValue {
  user: UserSummary | null;
  token: string | null;
  loading: boolean;
  retailCartCount: number;
  wholesaleCartCount: number;
  isApprovedWholesale: boolean;
  login: (email: string, password: string) => Promise<UserSummary>;
  register: (payload: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    address?: string;
    accountType: "CUSTOMER" | "WHOLESALE_BUYER";
    businessName?: string;
    gstNumber?: string;
    businessAddress?: string;
  }) => Promise<UserSummary>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  refreshCartCounts: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSummary | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [retailCartCount, setRetailCartCount] = useState(0);
  const [wholesaleCartCount, setWholesaleCartCount] = useState(0);

  const isApprovedWholesale = Boolean(
    user &&
      (user.role === "ADMIN" ||
        (user.role === "WHOLESALE_BUYER" && user.wholesaleApprovalStatus === "APPROVED"))
  );

  const refreshCartCounts = useCallback(async () => {
    const storedToken = typeof window !== "undefined" ? localStorage.getItem("gb_token") : null;
    if (!storedToken) {
      setRetailCartCount(0);
      setWholesaleCartCount(0);
      return;
    }
    try {
      const retail = await cartApi.getCart("RETAIL");
      setRetailCartCount(retail.totalItems || 0);
    } catch {
      setRetailCartCount(0);
    }

    try {
      const wholesale = await cartApi.getCart("WHOLESALE");
      setWholesaleCartCount(wholesale.totalItems || 0);
    } catch {
      setWholesaleCartCount(0);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const storedToken = typeof window !== "undefined" ? localStorage.getItem("gb_token") : null;
    if (!storedToken) {
      setUser(null);
      setToken(null);
      setLoading(false);
      return;
    }
    try {
      setToken(storedToken);
      const profile = await authApi.me();
      setUser(profile);
      await refreshCartCounts();
    } catch {
      localStorage.removeItem("gb_token");
      setUser(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  }, [refreshCartCounts]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string) => {
    const res = await authApi.login(email, password);
    localStorage.setItem("gb_token", res.token);
    setToken(res.token);
    setUser(res.user);
    await refreshCartCounts();
    return res.user;
  };

  const register = async (payload: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    address?: string;
    accountType: "CUSTOMER" | "WHOLESALE_BUYER";
    businessName?: string;
    gstNumber?: string;
    businessAddress?: string;
  }) => {
    const res = await authApi.register(payload);
    localStorage.setItem("gb_token", res.token);
    setToken(res.token);
    setUser(res.user);
    await refreshCartCounts();
    return res.user;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Local logout must still succeed if the token has already been invalidated.
    } finally {
      localStorage.removeItem("gb_token");
      setToken(null);
      setUser(null);
      setRetailCartCount(0);
      setWholesaleCartCount(0);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        retailCartCount,
        wholesaleCartCount,
        isApprovedWholesale,
        login,
        register,
        logout,
        refreshUser,
        refreshCartCounts,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
