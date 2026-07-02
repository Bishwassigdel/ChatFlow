"use client";

import { io, Socket } from "socket.io-client";
import { getAccessToken } from "./client";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5000";

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: false,
      auth: { token: getAccessToken() },
      transports: ["websocket", "polling"],
    });
  }
  return socket;
}

export function connectSocket() {
  const s = getSocket();
  s.auth = { token: getAccessToken() };
  if (!s.connected) s.connect();
  return s;
}

export function disconnectSocket() {
  if (socket?.connected) socket.disconnect();
}

export function joinConversation(conversationId: string) {
  getSocket().emit("conversation:join", conversationId);
}

export function leaveConversation(conversationId: string) {
  getSocket().emit("conversation:leave", conversationId);
}

export function emitTypingStart(conversationId: string) {
  getSocket().emit("typing:start", { conversationId });
}

export function emitTypingStop(conversationId: string) {
  getSocket().emit("typing:stop", { conversationId });
}
