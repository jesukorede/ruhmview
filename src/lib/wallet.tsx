"use client";
import React, { createContext, useContext, useMemo, useState } from "react";

type Role = "fan" | "creator" | "collector" | null;

type WalletContextValue = {
  connected: boolean;
  address: string | null;
  role: Role;
  connect: (role?: Role) => Promise<void>;
  disconnect: () => void;
};

const WalletContext = createContext<WalletContextValue | undefined>(undefined);

export default function WalletProvider({ children }: { children: React.ReactNode }) {
  const [connected, setConnected] = useState(false);
  const [address, setAddress] = useState<string | null>(null);
  const [role, setRole] = useState<Role>(null);

  const connect = async (nextRole?: Role) => {
    const fake = "0x" + Math.random().toString(16).slice(2).padEnd(40, "0");
    setAddress(fake);
    setConnected(true);
    setRole(nextRole ?? "fan");
  };

  const disconnect = () => {
    setConnected(false);
    setAddress(null);
    setRole(null);
  };

  const value = useMemo<WalletContextValue>(() => ({ connected, address, role, connect, disconnect }), [connected, address, role]);
  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export const useWallet = () => {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used within WalletProvider");
  return ctx;
};