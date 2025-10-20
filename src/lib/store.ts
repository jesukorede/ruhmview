import { create } from "zustand";

type ContentItem = {
  id: string;
  title: string;
  artist?: string;
  tags?: string[];
  thumbnail?: string;
};

type AppState = {
  role: "fan" | "creator" | "collector" | null;
  setRole: (r: AppState["role"]) => void;
  liked: Record<string, number>; // id -> score
  likedTags: Record<string, number>; // tag -> score
  likeContent: (id: string) => void;
  likeTags: (tags?: string[]) => void;
  feed: ContentItem[];
  setFeed: (items: ContentItem[]) => void;
};

export const useAppStore = create<AppState>((set) => ({
  role: null,
  setRole: (r) => set({ role: r }),
  liked: {},
  likedTags: {},
  likeContent: (id) => set((s) => ({ liked: { ...s.liked, [id]: (s.liked[id] ?? 0) + 1 } })),
  likeTags: (tags) => set((s) => {
    const next = { ...s.likedTags };
    (tags ?? []).forEach((t) => { next[t] = (next[t] ?? 0) + 1; });
    return { likedTags: next };
  }),
  feed: [],
  setFeed: (items) => set({ feed: items }),
}));