"use client";
import { useEffect, useRef, useState } from "react";
import { getSocket } from "@/lib/socket";

type ChatMessage = { id: string; user: string; text: string; ts: number };

export default function CommunityHubPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [room, setRoom] = useState("series-1");
  const socketRef = useRef<ReturnType<typeof getSocket> | null>(null);

  useEffect(() => {
    const socket = getSocket();
    socketRef.current = socket;
    socket.emit("join", { room });
    socket.on("chat", (msg: ChatMessage) => setMessages((m) => [...m, msg]));
    return () => {
      socket.off("chat");
      socket.emit("leave", { room });
    };
  }, [room]);

  const sendMessage = () => {
    if (!input.trim()) return;
    socketRef.current?.emit("chat", { room, text: input });
    setInput("");
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <h2 className="font-display text-3xl">Community Hub</h2>
      <div className="mt-4 flex gap-2">
        <select value={room} onChange={(e) => setRoom(e.target.value)} className="rounded-md bg-black/40 border border-white/10 px-3 py-2">
          <option value="series-1">Series 1</option>
          <option value="series-2">Series 2</option>
          <option value="series-3">Series 3</option>
        </select>
        <button className="rounded-full px-4 py-2 border border-neon-purple/50 hover:bg-neon-purple/20">Vote Featured Creator</button>
        <button className="rounded-full px-4 py-2 border border-neon-blue/50 hover:bg-neon-blue/20">Fund Next Episode</button>
      </div>
      <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-4">
        <div className="h-72 overflow-y-auto space-y-2">
          {messages.map((m) => (
            <div key={m.id} className="text-sm">
              <span className="text-white/60">{m.user}:</span> {m.text}
            </div>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <input value={input} onChange={(e) => setInput(e.target.value)} className="flex-1 rounded-md bg-black/40 border border-white/10 px-3 py-2" placeholder="Say something" />
          <button onClick={sendMessage} className="btn-neon">Send</button>
        </div>
      </div>
    </div>
  );
}