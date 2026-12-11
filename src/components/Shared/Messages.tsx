import type { ReactNode } from "react";
import { FaCheckCircle, FaExclamationTriangle } from "react-icons/fa";

/** Validation message under a field. The warning icon keeps color from being the only cue. */
export const FieldError = ({ id, children }: { id: string; children: ReactNode }) => (
  <p id={id} className="mt-2 flex items-start gap-1.5 text-sm text-error" role="alert">
    <FaExclamationTriangle aria-hidden="true" className="mt-0.5 shrink-0" />
    <span>{children}</span>
  </p>
);

/** Result of a submit (success or failure), with an icon in front of the text. */
export const StatusMessage = ({
  isError,
  className = "",
  children,
}: {
  isError: boolean;
  className?: string;
  children: ReactNode;
}) => (
  <p className={`flex items-start gap-1.5 ${isError ? "text-error" : "text-success"} ${className}`}>
    {isError ? (
      <FaExclamationTriangle aria-hidden="true" className="mt-1 shrink-0" />
    ) : (
      <FaCheckCircle aria-hidden="true" className="mt-1 shrink-0" />
    )}
    <span>{children}</span>
  </p>
);
