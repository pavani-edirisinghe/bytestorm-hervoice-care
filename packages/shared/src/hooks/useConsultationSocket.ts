import { useEffect, useRef, useState } from "react";
import type { ConsultationWsEvent, RealtimeChannelState } from "../types";

/**
 * Maintains an authenticated WebSocket channel for a consultation appointment
 * and triggers an automatic safe polling fallback whenever WebSocket is unavailable.
 */
export function useConsultationSocket(
  wsUrl: string | null,
  enabled: boolean,
  onEvent: (event: ConsultationWsEvent) => void,
  onPollFallback: () => void,
): RealtimeChannelState {
  const [state, setState] = useState<RealtimeChannelState>("idle");
  const onEventRef = useRef(onEvent);
  const onPollRef = useRef(onPollFallback);

  useEffect(() => {
    onEventRef.current = onEvent;
  }, [onEvent]);

  useEffect(() => {
    onPollRef.current = onPollFallback;
  }, [onPollFallback]);

  useEffect(() => {
    if (!enabled || !wsUrl) {
      setState("idle");
      return;
    }

    let disposed = false;
    let ws: WebSocket | null = null;
    let pollTimer: number | null = null;
    let reconnectTimer: number | null = null;
    let closedBySession = false;

    const startPolling = () => {
      if (pollTimer !== null || closedBySession || disposed) return;
      pollTimer = window.setInterval(() => {
        if (!disposed && !closedBySession) {
          onPollRef.current();
        }
      }, 4000);
    };

    const stopPolling = () => {
      if (pollTimer !== null) {
        window.clearInterval(pollTimer);
        pollTimer = null;
      }
    };

    const connect = () => {
      if (disposed || closedBySession) return;
      setState("connecting");
      try {
        ws = new WebSocket(wsUrl);
      } catch {
        setState("polling");
        startPolling();
        return;
      }

      ws.onopen = () => {
        if (disposed) return;
        setState("connected");
        stopPolling();
      };

      ws.onmessage = (evt) => {
        if (disposed) return;
        try {
          const parsed = JSON.parse(evt.data as string) as ConsultationWsEvent;
          if (parsed.type === "session.closed") {
            closedBySession = true;
            setState("closed");
            stopPolling();
          }
          onEventRef.current(parsed);
        } catch {
          // Ignore malformed frame
        }
      };

      ws.onclose = (evt) => {
        if (disposed) return;
        if (evt.code === 4000 || closedBySession) {
          closedBySession = true;
          setState("closed");
          stopPolling();
          return;
        }
        setState("polling");
        startPolling();
        reconnectTimer = window.setTimeout(() => {
          if (!disposed && !closedBySession) {
            connect();
          }
        }, 6000);
      };

      ws.onerror = () => {
        if (disposed || closedBySession) return;
        setState("polling");
        startPolling();
      };
    };

    connect();

    return () => {
      disposed = true;
      stopPolling();
      if (reconnectTimer !== null) {
        window.clearTimeout(reconnectTimer);
      }
      if (
        ws &&
        (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)
      ) {
        ws.close();
      }
    };
  }, [wsUrl, enabled]);

  return state;
}
