import { useEffect, useRef } from "react";

/**
 * Invokes `onSave(value)` only after `value` stops changing for `delayMs`.
 * Skips the initial mount so loading existing data never triggers a redundant write.
 */
export function useDebouncedSave<T>(
  value: T,
  onSave: ((latest: T) => void) | undefined,
  delayMs = 600
) {
  const isFirstRender = useRef(true);
  const saveRef = useRef(onSave);

  useEffect(() => {
    saveRef.current = onSave;
  }, [onSave]);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (!saveRef.current) return;

    const timer = window.setTimeout(() => {
      saveRef.current?.(value);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [value, delayMs]);
}
