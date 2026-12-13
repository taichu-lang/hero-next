@AGENTS.md

@docs/integration.md

## Package rules

- **Tiptap nodes: a nodeView requires a renderHTML.** Every Node that defines `addNodeView()` / `ReactNodeViewRenderer` MUST also define `renderHTML` (paired with `parseHTML`). On a route change, the unmount of `@tiptap/react`'s EditorContent first calls `setProps({ nodeViews: {} })` to clear every nodeView, then ProseMirror falls back to `spec.toDOM` to re-render those nodes; without `renderHTML` it throws `TypeError: node.type.spec.toDOM is not a function`. See `SkillNode` in `core/chat/ChatComposerInput.tsx`.

## FAQ

- HeroUI's `.dropdown__popover` comes with `md:min-w-55`; to set a smaller width, override it with `min-w-0`, ex: `w-20 min-w-0 md:min-w-0`.
