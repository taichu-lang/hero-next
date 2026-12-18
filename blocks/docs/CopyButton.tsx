"use client";

import { Button } from "hero-next/ui/Button";
import { CheckIcon, CopyIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

/** Copies the code of the surrounding `<figure>`. */
export function CopyButton({ className }: { className?: string }) {
  const t = useTranslations();
  const ref = useRef<HTMLButtonElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    const code = ref.current?.closest("figure")?.querySelector("pre")?.textContent;
    if (!code) {
      return;
    }
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      // No clipboard permission, or not a secure context: the code can still be selected by hand.
    }
  };

  return (
    <Button
      ref={ref}
      isIconOnly
      size="sm"
      variant="ghost"
      aria-label={copied ? t("docs.copied") : t("docs.copy")}
      onPress={handleCopy}
      className={className}
    >
      {copied ? <CheckIcon className="size-3.5" /> : <CopyIcon className="size-3.5" />}
    </Button>
  );
}
