"use client";

import { Chip, Modal } from "@heroui/react";
import { cn } from "@heroui/styles";
import { FileTextIcon, ImageIcon, SquareArrowUpRightExitIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { ReactNode, useEffect, useState } from "react";
import { Streamdown } from "streamdown";
import { MediaContent, MediaID, mediaKind } from "./type";

function useMediaName() {
  const t = useTranslations();
  return (media: MediaContent) =>
    media.name ||
    media.alt ||
    (mediaKind(media.media_type) === "image" ? t("chat.attachment.image") : t("chat.attachment.document"));
}

function MediaIcon({ media, className }: { media: MediaContent; className?: string }) {
  const Icon = mediaKind(media.media_type) === "image" ? ImageIcon : FileTextIcon;
  return <Icon className={cn("text-muted size-3.5 shrink-0", className)} />;
}

/**
 * The media attached to a user message: images and documents. Like the selections, the trigger shows the first
 * one and the count; a click opens a modal previewing each of them.
 */
export function ChatAttachmentList({ media, className }: { media: MediaContent[]; className?: string }) {
  const t = useTranslations();
  const mediaName = useMediaName();
  const [isOpen, setOpen] = useState(false);
  const [selected, setSelected] = useState(0);

  if (media.length === 0) {
    return null;
  }

  const current = media[Math.min(selected, media.length - 1)];

  return (
    <>
      <button
        type="button"
        aria-label={t("chat.attachment.attachments")}
        className={cn(
          "bg-surface hover:bg-default flex max-w-40 min-w-0 cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.75",
          className,
        )}
        onClick={() => {
          setSelected(0);
          setOpen(true);
        }}
      >
        <MediaIcon media={media[0]} />
        <span className="min-w-0 flex-1 truncate text-start text-xs">{mediaName(media[0])}</span>
        {media.length > 1 && (
          <Chip size="sm" className="shrink-0 px-0.5">
            <Chip.Label className="text-xs">{media.length}</Chip.Label>
          </Chip>
        )}
      </button>
      <Modal.Backdrop isOpen={isOpen} onOpenChange={setOpen}>
        <Modal.Container placement="center" className="px-safe sm:px-10">
          <Modal.Dialog aria-label={t("chat.attachment.attachments")} className="sm:max-w-4xl">
            <Modal.CloseTrigger className="absolute top-3 right-3 z-10" />
            <Modal.Body className="flex flex-col gap-3">
              <div className="flex min-w-0 items-center gap-2 pe-8">
                <MediaIcon media={current} className="size-3.5" />
                <h2 className="min-w-0 truncate text-base font-medium">{mediaName(current)}</h2>
                {current.url && (
                  <a
                    href={current.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={t("chat.attachment.openInNewTab")}
                    title={t("chat.attachment.openInNewTab")}
                    className="text-muted hover:text-foreground shrink-0"
                  >
                    <SquareArrowUpRightExitIcon className="size-3.5" />
                  </a>
                )}
              </div>
              <div className="flex h-[70vh] min-h-0 flex-col gap-3 sm:flex-row">
                {media.length > 1 && (
                  <ul className="flex shrink-0 gap-1 overflow-auto sm:w-48 sm:flex-col">
                    {media.map((item, index) => (
                      <li key={MediaID(item) ?? index} className="shrink-0">
                        <button
                          type="button"
                          className={cn(
                            "hover:bg-default flex w-full max-w-48 cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.75 text-xs",
                            item === current && "bg-default",
                          )}
                          onClick={() => setSelected(index)}
                        >
                          <MediaIcon media={item} />
                          <span className="min-w-0 flex-1 truncate text-start">{mediaName(item)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="bg-default/40 min-h-0 min-w-0 flex-1 overflow-hidden rounded-xl">
                  <MediaPreview key={MediaID(current) ?? current.url} media={current} />
                </div>
              </div>
            </Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </>
  );
}

function MediaPreview({ media }: { media: MediaContent }) {
  const t = useTranslations();

  if (!media.url) {
    return <PreviewMessage>{t("chat.attachment.unavailable")}</PreviewMessage>;
  }

  const kind = mediaKind(media.media_type);
  if (kind === "image") {
    return (
      <div className="flex size-full items-center justify-center">
        {/* Signed media url of an unknown size: next/image adds nothing. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={media.url}
          alt={media.alt ?? media.name ?? ""}
          className="max-h-full max-w-full object-contain"
        />
      </div>
    );
  }

  if (kind === "text") {
    return <MarkdownPreview url={media.url} />;
  }

  // The content route serves a pdf inline, so the browser's viewer renders it; so does a media of a kind this
  // preview does not know, whatever the browser can show.
  return <iframe src={media.url} title={media.name ?? ""} className="size-full border-0" />;
}

/** Loads a markdown file and renders it. Keyed by the media, so it loads once per file. */
function MarkdownPreview({ url }: { url: string }) {
  const t = useTranslations();
  const [text, setText] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // The state is set in the callbacks only, never while the effect runs.
    let current = true;
    fetch(url)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`load markdown failed: ${response.status}`);
        }

        return response.text();
      })
      .then((value) => {
        if (current) {
          setText(value);
        }
      })
      .catch(() => {
        if (current) {
          setFailed(true);
        }
      });

    return () => {
      current = false;
    };
  }, [url]);

  if (failed) {
    return <PreviewMessage>{t("chat.attachment.previewFailed")}</PreviewMessage>;
  }

  if (text === null) {
    return null;
  }

  return (
    <div className="size-full overflow-auto px-5 py-4 text-sm">
      <Streamdown controls={false} linkSafety={{ enabled: false }} lineNumbers={false}>
        {text}
      </Streamdown>
    </div>
  );
}

function PreviewMessage({ children }: { children: ReactNode }) {
  return <p className="text-muted flex size-full items-center justify-center p-6 text-sm">{children}</p>;
}
