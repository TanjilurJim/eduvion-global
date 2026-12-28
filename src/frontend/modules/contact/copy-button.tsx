"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

type CopyButtonProps = {
  value: string;
  label: string;
  copiedLabel?: string;
  className?: string;
  showText?: boolean;
};

export function CopyButton({
  value,
  label,
  copiedLabel = "Copied",
  className,
  showText = false,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  async function handleCopy() {
    if (timer.current !== null) window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(value);
      setFailed(false);
      setCopied(true);
    } catch {
      setCopied(false);
      setFailed(true);
    }
    timer.current = window.setTimeout(() => {
      setCopied(false);
      setFailed(false);
    }, 2200);
  }

  const stateText = failed ? "Copy failed" : copied ? copiedLabel : label;

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={className ? `copyBtn ${className}` : "copyBtn"}
      data-copied={copied ? "true" : undefined}
      aria-label={stateText}
    >
      {copied ? (
        <Check size={15} strokeWidth={2.2} aria-hidden="true" />
      ) : (
        <Copy size={15} strokeWidth={1.9} aria-hidden="true" />
      )}
      {showText && <span>{stateText}</span>}
      <span className="sr-only" aria-live="polite">
        {copied ? `${label}: ${copiedLabel}` : failed ? "Could not copy to clipboard" : ""}
      </span>
    </button>
  );
}
