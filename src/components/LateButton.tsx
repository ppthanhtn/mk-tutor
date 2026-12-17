import type { ReactNode } from "react";
import { useLateFocus } from "./useLateFocus";

/** A button that takes keyboard focus a moment after it appears (see useLateFocus). */
export function LateButton({
  className,
  onClick,
  children,
}: {
  className: string;
  onClick: () => void;
  children: ReactNode;
}) {
  const ref = useLateFocus<HTMLButtonElement>();
  return (
    <button ref={ref} type="button" className={className} onClick={onClick}>
      {children}
    </button>
  );
}
