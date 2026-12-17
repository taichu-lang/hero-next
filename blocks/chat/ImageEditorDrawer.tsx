"use client";

import { Button, Modal, Slider, Spinner, ToggleButton, ToggleButtonGroup } from "@heroui/react";
import { cn } from "@heroui/styles";
import {
  buildMaskPng,
  MaskCanvas,
  MaskStroke,
  MediaContent,
  MediaID,
  sameMedia,
  useActiveTurn,
  useImageEditor,
} from "hero-next/chat";
import { HoverPopover } from "hero-next/layout";
import {
  BrushIcon,
  CircleHelpIcon,
  DownloadIcon,
  EraserIcon,
  Redo2Icon,
  Trash2Icon,
  Undo2Icon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { ReactNode, useState } from "react";

/** What the composer of the editor needs from the canvas to send an edit. */
export interface ImageEditorComposerContext {
  /** The image to edit. */
  source: MediaContent;
  /** The image is loaded: a mask can be built. */
  ready: boolean;
  /**
   * Builds the mask png of the painted region, null when nothing is painted: the whole image is then edited.
   */
  buildMask: () => Promise<Blob | null>;
  /** Clears the painted region, once the edit is sent. */
  clearMask: () => void;
}

export interface ImageEditorDrawerProps {
  error?: string;
  /** Renders the composer that describes and sends the edit; the host owns the request. */
  composer: (context: ImageEditorComposerContext) => ReactNode;
}

const DEFAULT_BRUSH_SIZE = 40;

/**
 * The full-screen image editor: the user paints the region to change on the image (optional), describes the
 * change and applies it. The editor only renders and builds the mask; sending the edit is left to the host. The
 * images of the session are listed in the header, so a result can be edited again without leaving the editor.
 */
export function ImageEditorDrawer(props: ImageEditorDrawerProps) {
  const t = useTranslations();
  const open = useImageEditor((s) => s.open);
  const source = useImageEditor((s) => s.source);
  const versions = useImageEditor((s) => s.versions);
  const { setSource, close } = useImageEditor.getState();
  // An edit runs as a turn of the conversation: the editor waits for it like the composer does.
  const running = useActiveTurn((s) => s.status) !== "idle";

  return (
    <Modal.Backdrop isOpen={open} onOpenChange={(isOpen) => !isOpen && close()}>
      <Modal.Container size="full">
        <Modal.Dialog aria-label={t("chat.imageEdit.title")} className="flex h-dvh flex-col gap-0 p-0">
          <header className="flex min-h-14 shrink-0 items-center gap-2 border-b px-2 pt-[env(safe-area-inset-top)] sm:gap-3 sm:px-4">
            <h2 className="hidden shrink-0 text-base font-medium sm:block">{t("chat.imageEdit.title")}</h2>
            <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto py-1">
              {versions.length > 1 &&
                versions.map((version, index) => (
                  <button
                    key={MediaID(version) ?? index}
                    type="button"
                    aria-label={t("chat.imageEdit.version", { index: index + 1 })}
                    className={cn(
                      "size-10 shrink-0 overflow-hidden rounded-lg ring-offset-2",
                      source && sameMedia(source, version) ? "ring-accent ring-2" : "opacity-70",
                    )}
                    disabled={running}
                    onClick={() => setSource(version)}
                  >
                    {/* Signed media url of an unknown size: next/image adds nothing. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={version.url} alt={version.alt ?? ""} className="size-full object-cover" />
                  </button>
                ))}
            </div>
            {source?.url && (
              <a
                href={source.url}
                target="_blank"
                rel="noreferrer"
                download
                aria-label={t("chat.imageEdit.download")}
                className="text-muted hover:text-foreground p-2"
              >
                <DownloadIcon className="size-4" />
              </a>
            )}
            {/* Absolute by default, which would cover the download button: keep it in the flow of the header. */}
            <Modal.CloseTrigger className="static" />
          </header>

          {source?.url && (
            // Keyed by the image: the strokes of one image mean nothing on another.
            <ImageEditorBody key={MediaID(source) ?? source.url} {...props} source={source} running={running} />
          )}
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

function ImageEditorBody({
  source,
  running,
  error,
  composer,
}: ImageEditorDrawerProps & {
  source: MediaContent;
  running: boolean;
}) {
  const t = useTranslations();
  const [mode, setMode] = useState<MaskStroke["mode"]>("paint");
  const [brushSize, setBrushSize] = useState(DEFAULT_BRUSH_SIZE);
  const [strokes, setStrokes] = useState<MaskStroke[]>([]);
  const [undone, setUndone] = useState<MaskStroke[]>([]);
  const [natural, setNatural] = useState<{ width: number; height: number } | null>(null);
  const disabled = running;

  const undo = () => {
    const last = strokes[strokes.length - 1];
    if (last) {
      setStrokes(strokes.slice(0, -1));
      setUndone([...undone, last]);
    }
  };

  const redo = () => {
    const last = undone[undone.length - 1];
    if (last) {
      setUndone(undone.slice(0, -1));
      setStrokes([...strokes, last]);
    }
  };

  const clear = () => {
    setStrokes([]);
    setUndone([]);
  };

  const buildMask = async () => (natural ? buildMaskPng(natural.width, natural.height, strokes) : null);

  return (
    <>
      <div className="relative flex min-h-0 flex-1 overflow-hidden p-2 sm:p-4">
        <MaskCanvas
          className="size-full"
          url={source.url!}
          alt={source.alt}
          mode={mode}
          brushSize={brushSize}
          strokes={strokes}
          disabled={disabled}
          onLoad={(width, height) => setNatural({ width, height })}
          onStroke={(stroke) => {
            setStrokes((current) => [...current, stroke]);
            setUndone([]);
          }}
        />
        {disabled && (
          <div className="bg-background/40 absolute inset-0 flex items-center justify-center">
            <Spinner />
          </div>
        )}
      </div>

      <div className="mx-auto flex w-full max-w-3xl shrink-0 flex-col gap-2 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:gap-3 sm:px-4 sm:pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-between gap-2">
          {/* The brush: what a stroke does, and how wide it is. */}
          <div className="bg-background-secondary flex min-w-0 items-center gap-2 rounded-full p-1 pr-3 sm:gap-3">
            <ToggleButtonGroup
              size="sm"
              selectionMode="single"
              disallowEmptySelection
              selectedKeys={new Set([mode])}
              onSelectionChange={(keys) => {
                const [key] = [...keys];
                if (key === "paint" || key === "erase") {
                  setMode(key);
                }
              }}
              isDisabled={disabled}
            >
              <ToggleButton id="paint" aria-label={t("chat.imageEdit.brush")}>
                <BrushIcon className="size-4" />
              </ToggleButton>
              <ToggleButton id="erase" aria-label={t("chat.imageEdit.eraser")}>
                <EraserIcon className="size-4" />
              </ToggleButton>
            </ToggleButtonGroup>

            <Slider
              aria-label={t("chat.imageEdit.brushSize")}
              className="w-20 sm:w-36"
              minValue={8}
              maxValue={160}
              value={brushSize}
              onChange={(value) => setBrushSize(Array.isArray(value) ? value[0] : value)}
              isDisabled={disabled}
            >
              <Slider.Track>
                <Slider.Fill />
                <Slider.Thumb />
              </Slider.Track>
            </Slider>
          </div>

          {/* The history of the strokes, and the help. */}
          <div className="bg-background-secondary flex shrink-0 items-center gap-0.5 rounded-full p-1">
            <Button
              isIconOnly
              size="sm"
              variant="ghost"
              aria-label={t("chat.imageEdit.undo")}
              isDisabled={disabled || strokes.length === 0}
              onPress={undo}
            >
              <Undo2Icon className="size-4" />
            </Button>
            <Button
              isIconOnly
              size="sm"
              variant="ghost"
              aria-label={t("chat.imageEdit.redo")}
              isDisabled={disabled || undone.length === 0}
              onPress={redo}
            >
              <Redo2Icon className="size-4" />
            </Button>
            <Button
              isIconOnly
              size="sm"
              variant="ghost"
              aria-label={t("chat.imageEdit.clear")}
              isDisabled={disabled || strokes.length === 0}
              onPress={clear}
            >
              <Trash2Icon className="size-4" />
            </Button>
            {/* Hover on a desktop, tap on a touch screen, where a tooltip never opens. */}
            <HoverPopover
              placement="top end"
              className="max-w-64"
              trigger={
                <button
                  type="button"
                  aria-label={t("chat.imageEdit.help")}
                  className="text-muted hover:text-foreground flex size-8 items-center justify-center rounded-full"
                >
                  <CircleHelpIcon className="size-4" />
                </button>
              }
            >
              <p className="text-sm">{t("chat.imageEdit.hint")}</p>
            </HoverPopover>
          </div>
        </div>

        {error && <p className="text-danger text-xs">{error}</p>}

        {composer({ source, ready: natural !== null, buildMask, clearMask: clear })}
      </div>
    </>
  );
}
