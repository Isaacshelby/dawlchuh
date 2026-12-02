import { useCallback, useEffect, useRef, useState } from 'react';
import { GameState } from '../game/engine';
import { isValidRoomCode } from './codes';

export interface RoomSeatView {
  name: string;
  connected: boolean;
}

export interface RoomView {
  you: number;
  started: boolean;
  seats: (RoomSeatView | null)[];
  game: GameState | null;
}

export type RoomStatus = 'connecting' | 'open' | 'error';
export type RoomErrorReason = 'invalid' | 'started' | 'full' | 'unreachable' | null;

export interface OutgoingMessage {
  type: 'join' | 'start' | 'play' | 'restart';
  name?: string;
  cardId?: string;
  callTrump?: boolean;
  trumpScope?: 'trick' | 'deal';
}

const CONNECTION_STORAGE_KEY = 'four-tens-connection';

function getConnectionId(): string {
  if (typeof window === 'undefined') return 'ssr';
  let id = window.sessionStorage.getItem(CONNECTION_STORAGE_KEY);
  if (!id) {
    id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(CONNECTION_STORAGE_KEY, id);
  }
  return id;
}

export function useTenRoom(code: string) {
  const [view, setView] = useState<RoomView | null>(null);
  const [status, setStatus] = useState<RoomStatus>('connecting');
  const [error, setError] = useState<RoomErrorReason>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const hasMessageRef = useRef(false);
  const terminalErrorRef = useRef<RoomErrorReason>(null);

  useEffect(() => {
    const normalized = code.toUpperCase();
    if (!isValidRoomCode(normalized)) {
      setStatus('error');
      setError('invalid');
      return;
    }

    let disposed = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let timeoutTimer: ReturnType<typeof setTimeout> | null = null;
    hasMessageRef.current = false;
    terminalErrorRef.current = null;
    setStatus('connecting');
    setError(null);
    setView(null);

    const connect = () => {
      if (disposed) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const connId = getConnectionId();
      const wsUrl = `${protocol}//${window.location.host}/ws/ten-table?code=${encodeURIComponent(
        normalized,
      )}&id=${encodeURIComponent(connId)}`;

      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      if (timeoutTimer) clearTimeout(timeoutTimer);
      timeoutTimer = setTimeout(() => {
        if (!disposed && !hasMessageRef.current) {
          terminalErrorRef.current = 'unreachable';
          setStatus('error');
          setError('unreachable');
          ws.close();
        }
      }, 12000);

      ws.onmessage = (event) => {
        if (disposed) return;
        hasMessageRef.current = true;
        if (timeoutTimer) {
          clearTimeout(timeoutTimer);
          timeoutTimer = null;
        }

        try {
          const data = JSON.parse(event.data);
          if (data.type === 'error') {
            const reason: RoomErrorReason =
              data.reason === 'full' || data.reason === 'started' || data.reason === 'invalid'
                ? data.reason
                : 'unreachable';
            terminalErrorRef.current = reason;
            setStatus('error');
            setError(reason);
          } else if (data.type === 'welcome') {
            setStatus('open');
            setError(null);
          } else if (data.type === 'state') {
            setStatus('open');
            setError(null);
            setView(data.view as RoomView);
          }
        } catch {
          // Ignore malformed messages
        }
      };

      ws.onerror = () => {
        // Handled by onclose / timeout
      };

      ws.onclose = () => {
        if (disposed) return;
        if (terminalErrorRef.current) return;
        if (!hasMessageRef.current) {
          // Retry briefly while waiting for initial connection
          reconnectTimer = setTimeout(connect, 1500);
        } else {
          reconnectTimer = setTimeout(connect, 1500);
        }
      };
    };

    connect();

    return () => {
      disposed = true;
      if (timeoutTimer) clearTimeout(timeoutTimer);
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [code]);

  const send = useCallback((msg: OutgoingMessage) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg));
    }
  }, []);

  return { view, status, error, send };
}
