export type TruEventHandler<T = unknown> = (payload: T) => void;

const truListeners: Map<string, Set<TruEventHandler>> = new Map();

export function tru_on<T = unknown>(eventName: string, handler: TruEventHandler<T>): () => void {
  const existing = truListeners.get(eventName) ?? new Set<TruEventHandler>();
  existing.add(handler as TruEventHandler);
  truListeners.set(eventName, existing);

  return () => {
    existing.delete(handler as TruEventHandler);
  };
}

export function tru_emit<T = unknown>(eventName: string, payload: T): void {
  const handlers = truListeners.get(eventName);
  if (!handlers) return;
  handlers.forEach((handler) => {
    try {
      handler(payload);
    } catch (err) {
      console.error(`[TruEventBus] Error on ${eventName}:`, err);
    }
  });
}
