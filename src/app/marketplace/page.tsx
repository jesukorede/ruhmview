"use client";
import { useEffect, useState } from "react";
import { fetchCollections, postTrade, fetchWallet } from "@/lib/api";
import { useWallet } from "@/lib/wallet";

type Item = { id: string; title: string; price?: number; owner?: string };

export default function MarketplacePage() {
  const [items, setItems] = useState<Item[]>([]);
  const [note, setNote] = useState<string | null>(null);
  const { address, connected } = useWallet();
  const [balance, setBalance] = useState<number | null>(null);
  const [owned, setOwned] = useState<Item[]>([]);

  useEffect(() => {
    fetchCollections().then(setItems).catch(() => setItems([]));
  }, []);

  useEffect(() => {
    if (!connected || !address) { setBalance(null); setOwned([]); return; }
    fetchWallet(address).then((w) => { setBalance(w.balance); setOwned(w.assets); }).catch(() => { setBalance(null); setOwned([]); });
  }, [connected, address]);

  const buy = async (id: string) => {
    setNote("Processing purchase...");
    try {
      const res = await postTrade({ id, action: "buy", address });
      setNote(`Purchased ${res.id}`);
    } catch (e) {
      setNote("Buy failed (stub)");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <h2 className="font-display text-3xl">Marketplace</h2>
      <div className="mt-2 text-white/80">Wallet Balance: {balance ?? "—"} SOM</div>
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((i) => (
          <div key={i.id} className="rounded-xl border border-white/10 bg-white/5 p-4">
            <div className="aspect-video rounded-lg bg-black/40 mb-3" />
            <h3 className="text-lg font-semibold">{i.title}</h3>
            <p className="text-sm text-white/60">Owner: {i.owner ?? "—"}</p>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-white/80">{i.price ? `${i.price} SOM` : "—"}</span>
              <button onClick={() => buy(i.id)} className="rounded-full px-4 py-2 border border-neon-green/50 hover:bg-neon-green/20">Buy</button>
            </div>
          </div>
        ))}
      </div>
      {note && <p className="mt-4 text-white/70">{note}</p>}
      <div className="mt-10">
        <h3 className="font-display text-2xl">Owned Assets</h3>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {owned.map((i) => (
            <div key={i.id} className="rounded-xl border border-white/10 bg-white/5 p-4">
              <div className="aspect-video rounded-lg bg-black/40 mb-3" />
              <h4 className="text-lg font-semibold">{i.title}</h4>
              <span className="text-white/80">{i.price ? `${i.price} SOM` : "—"}</span>
            </div>
          ))}
          {owned.length === 0 && <p className="text-white/60">No assets owned yet.</p>}
        </div>
      </div>
    </div>
  );
}