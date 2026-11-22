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

/**
 * After a move button is pressed: when the item reached the top or the bottom, the button is turned off and the
 * browser drops focus to the page, so focus goes to its partner (Up's is the next button, Down's the one before).
 * Otherwise the button keeps it: an item moved down is put back in the page, which drops focus too.
 */
export function keepMoveFocus(button: HTMLButtonElement, partner: 'next' | 'previous') {
  requestAnimationFrame(() => {
    const other = partner === 'next' ? button.nextElementSibling : button.previousElementSibling;
    if (!button.disabled) button.focus();
    else if (other instanceof HTMLElement) other.focus();
  });
}
