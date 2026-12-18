"use client";

import { Button, Drawer } from "@heroui/react";
import { cn } from "@heroui/styles";
import { AnnotationEvidence } from "hero-next/chat";
import { useMobile } from "hero-next/hooks/useMobile";
import { XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { createContext, useContext, useState } from "react";

interface AnnotationListState {
  open: boolean;
  annotations: AnnotationEvidence[];
  accepted: string[];

  setOpen: (open: boolean) => void;
  setAnnotations: (annotations: AnnotationEvidence[]) => void;
  setAccepted: (accepted: string[]) => void;
}

const AnnotationListViewContext = createContext<AnnotationListState | null>(null);

export function useAnnotationListView() {
  const ctx = useContext(AnnotationListViewContext);
  if (!ctx) {
    throw new Error("useAnnotationListView must be used within a AnnotationListViewProvider");
  }

  return ctx;
}

export function AnnotationListViewProvider({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState<boolean>(false);
  const [annotations, setAnnotations] = useState<AnnotationEvidence[]>([]);
  const [accepted, setAccepted] = useState<string[]>([]);

  return (
    <AnnotationListViewContext.Provider
      value={{ open, annotations, accepted, setOpen, setAnnotations, setAccepted }}
    >
      <div className={cn(className)}>{children}</div>
    </AnnotationListViewContext.Provider>
  );
}

function AnnotationSource({ url, title, content }: AnnotationEvidence) {
  // og:site_name is better.
  const name = new URL(url).host;

  return (
    <a className="hover:bg-default rounded-xl p-2" href={url} target="_blank">
      <p className="text-muted text-xs">{name}</p>
      <p className="mt-px line-clamp-1 text-sm">{title || content}</p>
    </a>
  );
}

export function AnnotationListView() {
  const t = useTranslations();
  const { open, setOpen, annotations, accepted, setAnnotations, setAccepted } = useAnnotationListView();
  // A side panel would squeeze the chat on phones, use a bottom sheet instead.
  const isMobile = useMobile();
  const acceptedList = annotations.filter((a) => accepted.includes(a.id));
  const restList = annotations.filter((a) => !accepted.includes(a.id));

  const handleClose = () => {
    setOpen(false);
    setAnnotations([]);
    setAccepted([]);
  };

  const list = (
    <>
      <div className="flex flex-col gap-2 px-1 py-2">
        {acceptedList.map((a) => (
          <AnnotationSource key={a.id} {...a} />
        ))}
      </div>
      {restList.length > 0 && (
        <span className="text-muted mt-4 mb-2 px-2 text-xs">{t("chat.annotation.more")}</span>
      )}
      <div className="flex flex-col gap-2 px-1 py-2">
        {restList.map((a) => (
          <AnnotationSource key={a.id} {...a} />
        ))}
      </div>
    </>
  );

  if (isMobile) {
    return (
      <Drawer isOpen={open} onOpenChange={(isOpen) => !isOpen && handleClose()}>
        <Drawer.Backdrop>
          <Drawer.Content placement="bottom">
            <Drawer.Dialog
              aria-label={t("chat.annotation.sources")}
              className="px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
            >
              <Drawer.Handle />
              <Drawer.Header className="px-2">
                <Drawer.Heading className="text-base">{t("chat.annotation.sources")}</Drawer.Heading>
              </Drawer.Header>
              <Drawer.Body className="flex flex-col">{list}</Drawer.Body>
            </Drawer.Dialog>
          </Drawer.Content>
        </Drawer.Backdrop>
      </Drawer>
    );
  }

  return (
    <div
      className={cn(
        "border-default flex h-full w-2xs shrink-0 flex-col overflow-x-hidden overflow-y-auto border-x 2xl:w-xs",
        {
          "w-0": !open,
        },
      )}
    >
      {/* height + border are same as ChatNav */}
      <div className="border-default flex h-appbar shrink-0 items-center justify-between border-b px-2">
        <p className="text-base">{t("chat.annotation.sources")}</p>
        <Button isIconOnly variant="ghost" size="sm" onClick={handleClose}>
          <XIcon className="size-4" />
        </Button>
      </div>
      {list}
    </div>
  );
}
