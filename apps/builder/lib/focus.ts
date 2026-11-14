/**
 * Focuses the Editor pane's heading, so a screen reader hears where it is. Returns false when the pane is
 * hidden (a phone showing another pane) or has no heading.
 */
export function focusEditorHeading() {
  const heading = document.querySelector<HTMLElement>('.pf-inspector h2');
  if (!heading?.getClientRects().length) return false;
  heading.tabIndex = -1;
  heading.focus();
  return true;
}
