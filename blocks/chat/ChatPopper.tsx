import { SelectionPopper, useSelectionContext } from "hero-next/layout";

export function ChatPopper() {
  const { selection } = useSelectionContext();

  const handleAdd = () => {
    if (!selection) {
      return;
    }

    console.log(selection);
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
