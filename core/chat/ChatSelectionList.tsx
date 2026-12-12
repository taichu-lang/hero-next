"use client";

import { Chip } from "@heroui/react";
import { cn } from "@heroui/styles";
import { TextQuoteIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useChatView, useChatViewActions } from "./ChatViewContext";

function SelectionItem({ text, onRemove }: { text: string; onRemove?: () => void }) {
  const t = useTranslations();

  return (
    // Icons sit in a box one line tall (`h-lh`) so they stay aligned with the first line of wrapped text.
    <div className="hover:bg-default flex items-start gap-1.5 rounded-lg px-2 py-1.75 text-xs">
      <span className="flex h-lh shrink-0 items-center">
        <TextQuoteIcon className="text-muted size-3.5" />
      </span>
      <p className="min-w-0 flex-1 wrap-break-word">{text}</p>
      {onRemove && (
        <button
          type="button"
          aria-label={t("chat.selection.remove")}
          className="text-muted hover:text-foreground flex h-lh shrink-0 cursor-pointer items-center"
          onClick={onRemove}
        >
          <XIcon className="size-3.5" />
        </button>
      )}
    </div>
  );
}

/**
 * Where the full list opens: always above the trigger, aligned to its start (composer) or its end (user
 * messages, which sit on the right).
 */
export type ChatSelectionListPlacement = "top-start" | "top-end";

/**
 * A list of quoted texts. The trigger shows the first one and the count; hovering it reveals the whole list,
 * where each item can be removed if `onRemove` is given.
 */
export function ChatSelectionListView({
  selections,
  onRemove,
  placement = "top-start",
  className,
}: {
  selections: string[];
  onRemove?: (index: number) => void;
  placement?: ChatSelectionListPlacement;
  className?: string;
}) {
  if (selections.length === 0) {
    return null;
  }

  return (
    // CSS hover rather than a popover: the list stays open while the pointer moves from the trigger into it,
    // so its remove buttons are reachable. The list sits flush on the trigger (padding on the wrapper, not
    // margin on the list) so there is no gap that would end the hover.
    <div className={cn("group relative max-w-40 min-w-0", className)}>
      <div className="bg-surface flex min-w-0 cursor-default items-center gap-1.5 rounded-lg px-2 py-1.75">
        <TextQuoteIcon className="text-muted size-3.5 shrink-0" />
        <p className="min-w-0 flex-1 truncate text-xs">{selections[0]}</p>
        {selections.length > 1 && (
          <Chip size="sm" className="shrink-0 px-0.5">
            <Chip.Label className="text-xs">{selections.length}</Chip.Label>
          </Chip>
        )}
      </div>
      <div
        className={cn(
          // `w-max` so the list is sized by its content (up to `max-w-xs`), not by the narrow trigger.
          "absolute bottom-full z-20 hidden w-max max-w-xs pb-1 group-focus-within:block group-hover:block",
          placement === "top-start" ? "left-0" : "right-0",
        )}
      >
        <div className="bg-overlay shadow-overlay flex max-h-64 flex-col gap-0.5 overflow-y-auto rounded-xl p-1">
          {selections.map((text, index) => (
            <SelectionItem key={text} text={text} onRemove={onRemove && (() => onRemove(index))} />
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * The texts the user picked from earlier messages, pending in the composer; each can be removed.
 */
export function ChatSelectionList() {
  const selections = useChatView((s) => s.selections);
  const { removeSelection } = useChatViewActions();

  return <ChatSelectionListView selections={selections} onRemove={removeSelection} />;
}
