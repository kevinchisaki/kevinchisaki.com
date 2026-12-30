"use client";

import { useEffect, useRef, useState } from "react";
import { IconButton } from "./icon-button";
import { CheckIcon, EnvelopeIcon } from "./icons";

/** How long the check mark stays before the envelope returns. */
const COPIED_MS = 2000;

/** Copies an email address and shows a check mark once it has. */
export function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const timeout = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timeout.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // The clipboard can be blocked; a new message still gets them there.
      window.location.href = `mailto:${email}`;
      return;
    }
    setCopied(true);
    window.clearTimeout(timeout.current);
    timeout.current = window.setTimeout(() => setCopied(false), COPIED_MS);
  };

  return (
    <>
      <IconButton
        label="Copy email address"
        icon={
          // Both icons share one cell, so they cross-fade in place.
          <span className="grid *:col-start-1 *:row-start-1 *:transition-[opacity,scale] *:duration-(--duration-fast) *:ease-out">
            <span className={copied ? "scale-75 opacity-0" : ""}>
              <EnvelopeIcon />
            </span>
            <span className={copied ? "" : "scale-75 opacity-0"}>
              <CheckIcon />
            </span>
          </span>
        }
        variant="solid"
        onClick={copy}
      />
      <span role="status" className="sr-only">
        {copied && "Email address copied"}
      </span>
    </>
  );
}
