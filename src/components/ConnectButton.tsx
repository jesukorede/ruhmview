"use client";
import { useWallet } from "@/lib/wallet";

export default function ConnectButton() {
  const { connected, address, connect, disconnect } = useWallet();
  return connected ? (
    <button
      onClick={disconnect}
      className="rounded-full bg-neon-green/20 hover:bg-neon-green/30 border border-neon-green/50 px-3 py-1 text-sm"
      title={address ?? undefined}
    >
      {address?.slice(0, 6)}…{address?.slice(-4)}
    </button>
  ) : (
    <button
      onClick={() => connect("fan")}
      className="rounded-full bg-neon-pink/20 hover:bg-neon-pink/30 border border-neon-pink/50 px-3 py-1 text-sm"
    >
      Connect
    </button>
  );
}