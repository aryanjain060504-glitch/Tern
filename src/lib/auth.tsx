"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getToken, setToken, setUnauthorizedHandler } from "./api";

interface AuthContextValue {
  token: string | null;
  ready: boolean;
  signIn: (token: string) => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [token, setTokenState] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setTokenState(getToken());
    setReady(true);
    setUnauthorizedHandler(() => {
      setTokenState(null);
      router.replace("/login?expired=1");
    });
  }, [router]);

  function signIn(newToken: string) {
    setToken(newToken);
    setTokenState(newToken);
  }

  function signOut() {
    setToken(null);
    setTokenState(null);
    router.replace("/login");
  }

  return (
    <AuthContext.Provider value={{ token, ready, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { token, ready } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (ready && !token) {
      router.replace("/login");
    }
  }, [ready, token, router]);

  if (!ready || !token) {
    return (
      <div className="p-8 text-sm text-muted" role="status">
        Checking session...
      </div>
    );
  }

  return <>{children}</>;
}
