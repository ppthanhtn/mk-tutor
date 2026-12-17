import { useEffect, useRef } from "react";

/**
 * Focuses a button a moment after it appears, so the Enter that answered the question does not also
 * press it (and the child gets time to look at the result before Enter moves on).
 */
export function useLateFocus<T extends HTMLElement>(ms = 700) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const id = setTimeout(() => ref.current?.focus(), ms);
    return () => clearTimeout(id);
  }, [ms]);
  return ref;
}
