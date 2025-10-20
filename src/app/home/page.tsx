"use client";
import { useEffect, useMemo, useState } from "react";
import { fetchFeed, fetchRecommendations } from "@/lib/api";
import { useAppStore } from "@/lib/store";

export default function HomeFeed() {
  const feed = useAppStore((s) => s.feed);
  const setFeed = useAppStore((s) => s.setFeed);
  const likeContent = useAppStore((s) => s.likeContent);
  const likeTags = useAppStore((s) => s.likeTags);
  const likedTags = useAppStore((s) => s.likedTags);
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState<string | "all">("all");
  const [recs, setRecs] = useState<any[]>([]);

  useEffect(() => {
    fetchFeed().then(setFeed).catch(() => setFeed([]));
  }, [setFeed]);

  useEffect(() => {
    fetchRecommendations({ likes: likedTags }).then(setRecs).catch(() => setRecs([]));
  }, [likedTags]);

  const filtered = useMemo(() => {
    return feed.filter((item) => {
      const matchesQuery = query ? item.title.toLowerCase().includes(query.toLowerCase()) : true;
      const matchesTag = tag === "all" ? true : (item.tags || []).includes(tag);
      return matchesQuery && matchesTag;
    });
  }, [feed, query, tag]);

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <h2 className="font-display text-3xl">Latest Drops & Events</h2>

      <div className="mt-4 flex gap-3">
        <input
          placeholder="Search titles or artists"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 rounded-md bg-black/40 border border-white/10 px-3 py-2"
        />
        <select value={tag} onChange={(e) => setTag(e.target.value as any)} className="rounded-md bg-black/40 border border-white/10 px-3 py-2">
          <option value="all">All</option>
          <option value="cyberpunk">Cyberpunk</option>
          <option value="action">Action</option>
          <option value="romance">Romance</option>
          <option value="slice">Slice</option>
          <option value="event">Event</option>
        </select>
      </div>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((item) => (
          <div key={item.id} className="rounded-xl border border-white/10 bg-white/5 p-4">
            <div className="aspect-video rounded-lg bg-black/40 mb-3" />
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">{item.title}</h3>
                {item.artist && <p className="text-sm text-white/60">by {item.artist}</p>}
              </div>
              <button className="rounded-md px-3 py-1 border border-neon-purple/50 hover:bg-neon-purple/20" onClick={() => { likeContent(item.id); likeTags(item.tags); }}>
                Like
              </button>
            </div>
            {item.tags && (
              <div className="mt-2 text-xs text-white/60">{item.tags.join(" • ")}</div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-10">
        <h3 className="font-display text-2xl">Recommended For You</h3>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {recs.map((item) => (
            <div key={item.id} className="rounded-xl border border-white/10 bg-white/5 p-4">
              <div className="aspect-video rounded-lg bg-black/40 mb-3" />
              <h4 className="text-lg font-semibold">{item.title}</h4>
              {item.tags && <div className="mt-2 text-xs text-white/60">{item.tags.join(" • ")}</div>}
            </div>
          ))}
          {recs.length === 0 && <p className="text-white/60">Like content to see recommendations</p>}
        </div>
      </div>
    </div>
  );
}