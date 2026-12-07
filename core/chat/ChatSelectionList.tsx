"use client";

import { Chip } from "@heroui/react";
import { TextQuoteIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useChatView, useChatViewActions } from "./ChatViewContext";

function SelectionItem({ text, onRemove }: { text: string; onRemove: () => void }) {
  const t = useTranslations();

  return (
    <div className="hover:bg-default flex min-w-0 items-center gap-1.5 rounded-lg px-2 py-1">
      <TextQuoteIcon className="text-muted size-3.5 shrink-0" />
      <p className="min-w-0 flex-1 truncate text-xs">{text}</p>
      <button
        type="button"
        aria-label={t("chat.selection.remove")}
        className="text-muted hover:text-foreground shrink-0 cursor-pointer"
        onClick={onRemove}
      >
        <XIcon className="size-3.5" />
      </button>
    </div>
  );
}

/**
 * The texts the user picked from earlier messages. The trigger shows the first one and the count; hovering it
 * reveals the whole list above, where each item can be removed.
 */
export function ChatSelectionList() {
  const selections = useChatView((s) => s.selections);
  const { removeSelection } = useChatViewActions();

  if (selections.length === 0) {
    return null;
  }

  return (
    // CSS hover rather than a popover: the list stays open while the pointer moves from the trigger into it,
    // so its remove buttons are reachable. The list sits flush on the trigger (pb on the wrapper, not mb on
    // the list) so there is no gap that would end the hover.
    <div className="group relative max-w-64 min-w-0">
      <div className="bg-surface flex min-w-0 cursor-default items-center gap-1.5 rounded-lg py-1 pr-1 pl-2">
        <TextQuoteIcon className="text-muted size-3.5 shrink-0" />
        <p className="min-w-0 flex-1 truncate text-xs">{selections[0]}</p>
        {selections.length > 1 && (
          <Chip size="sm" className="shrink-0">
            {selections.length}
          </Chip>
        )}
      </div>
      <div className="absolute bottom-full left-0 z-20 hidden w-72 pb-1 group-focus-within:block group-hover:block">
        <div className="bg-overlay shadow-overlay flex max-h-64 flex-col gap-0.5 overflow-y-auto rounded-xl p-1">
          {selections.map((text, index) => (
            <SelectionItem key={text} text={text} onRemove={() => removeSelection(index)} />
          ))}
        </div>
      </div>
    </div>
  );
}
