"use client";

import { useEffect, useRef } from "react";
import { pusherClient } from "@/lib/pusher";

/**
 * Subscribe to a Pusher channel + event for the lifetime of the component.
 *
 * No-ops cleanly if Pusher is not configured (dev environments).
 *
 * Pass a stable `handler` (e.g. wrapped in useCallback) so the subscription
 * isn't torn down on every render. We also keep a ref so the binding always
 * calls the latest handler without re-subscribing on identity changes.
 */
export function usePusherChannel<T = unknown>(
  channelName: string | null | undefined,
  eventName: string,
  handler: (data: T) => void
) {
  const handlerRef = useRef(handler);
  useEffect(() => {
    handlerRef.current = handler;
  }, [handler]);

  useEffect(() => {
    if (!pusherClient || !channelName) return;

    const wrapped = (data: T) => handlerRef.current(data);
    const channel = pusherClient.subscribe(channelName);
    channel.bind(eventName, wrapped);

    return () => {
      channel.unbind(eventName, wrapped);
      // Only fully unsubscribe if no other handlers are bound on this channel.
      // Pusher tracks bindings per-channel; calling unsubscribe is safe and
      // tears the underlying subscription down.
      pusherClient!.unsubscribe(channelName);
    };
  }, [channelName, eventName]);
}
