import { useChatViewActions } from "hero-next/chat";
import { SelectionPopper, useSelectionContext } from "hero-next/layout";

export function ChatPopper() {
  const { selection, clearSelection } = useSelectionContext();
  const { addSelection } = useChatViewActions();

  const handleAdd = () => {
    if (!selection) {
      return;
    }

    addSelection(selection.text);
    // The text has been taken as context; drop the highlight along with the popper.
    window.getSelection()?.removeAllRanges();
    clearSelection();
  };

  return (
    <SelectionPopper>
      <div
        className="bg-surface hover:bg-surface-hover cursor-pointer rounded-xl px-2 py-1.75"
        onClick={handleAdd}
      >
        <p className="text-sm">Add comment</p>
      </div>
    </SelectionPopper>
  );
}
