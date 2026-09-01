import { useEffect } from "react";
import { getSocket } from "@/api/socket";
import type { Socket } from "socket.io-client";

export function useSocket(): Socket | null {
  return getSocket();
}

export function useSocketEvent<T = any>(
  event: string,
  handler: (data: T) => void
) {
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    socket.on(event, handler);
    return () => {
      socket.off(event, handler);
    };
  }, [event, handler]);
}
