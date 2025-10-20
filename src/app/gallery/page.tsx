"use client";
import { useEffect, useState } from "react";
import { fetchCollections, postTrade } from "@/lib/api";
import { useWallet } from "@/lib/wallet";

type Item = { id: string; title: string; description?: string; owner?: string; media?: string };

export default function GalleryPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [active, setActive] = useState<Item | null>(null);
  const { address, connected } = useWallet();
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    fetchCollections().then(setItems).catch(() => setItems([]));
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <h2 className="font-display text-3xl">INFT Gallery</h2>
      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((i) => (
          <button key={i.id} onClick={() => setActive(i)} className="rounded-xl border border-white/10 bg-white/5 p-4 text-left">
            <div className="aspect-video rounded-lg bg-black/40 mb-3" />
            <h3 className="text-lg font-semibold">{i.title}</h3>
            <p className="text-sm text-white/60 line-clamp-2">{i.description}</p>
          </button>
        ))}
      </div>
      {active && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setActive(null)}>
          <div className="w-full max-w-xl rounded-xl border border-white/10 bg-black/70 p-6" onClick={(e) => e.stopPropagation()}>
            <div className="aspect-video rounded-lg bg-black/40 mb-3" />
            <h3 className="text-xl font-semibold">{active.title}</h3>
            <p className="text-sm text-white/70 mt-2">{active.description}</p>
            <div className="mt-4 flex gap-3">
              <button
                className="btn-neon"
                onClick={async () => {
                  if (!connected || !address) { setNote("Connect wallet to collect"); return; }
                  setNote("Collecting...");
                  try {
                    const res = await postTrade({ id: active.id, action: "collect", address });
                    setNote(`Collected ${res.id}`);
                    setActive(null);
                  } catch (e) {
                    setNote("Collect failed (stub)");
                  }
                }}
              >
                Collect
              </button>
              <button className="rounded-full px-6 py-3 border border-white/20 hover:bg-white/10">View Ownership</button>
            </div>
            {note && <p className="mt-3 text-sm text-white/70">{note}</p>}
          </div>
        </div>
      )}
    </div>
  );
}