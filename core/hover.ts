/** Props a trigger element must accept: hover events and a ref (needed by Pressable). */
export interface HoverTriggerProps {
  onMouseEnter?: React.MouseEventHandler<never>;
  onMouseLeave?: React.MouseEventHandler<never>;
  ref?: React.Ref<never>;
}
