import axios from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000",
});

export const fetchFeed = async () => {
  const { data } = await api.get("/api/feed");
  return data;
};

export const fetchCollections = async () => {
  const { data } = await api.get("/api/collections");
  return data;
};

export const postMint = async (payload: any) => {
  const { data } = await api.post("/api/mint", payload);
  return data;
};

export const postTrade = async (payload: any) => {
  const { data } = await api.post("/api/trade", payload);
  return data;
};

export const fetchRecommendations = async (payload: any) => {
  const { data } = await api.post("/api/recommendations", payload);
  return data;
};

export const fetchWallet = async (address?: string) => {
  const { data } = await api.get(`/api/wallet${address ? `?address=${address}` : ""}`);
  return data as { address: string; balance: number; assets: any[] };
};

export const fetchAssets = async (address?: string) => {
  const { data } = await api.get(`/api/assets${address ? `?address=${address}` : ""}`);
  return data as { address: string; assets: any[] };
};

export const postConcierge = async (payload: { text: string; room?: string; address?: string }) => {
  const { data } = await api.post("/api/agent/concierge", payload);
  return data as { address: string; text: string; reply: string };
};