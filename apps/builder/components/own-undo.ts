/**
 * True when Ctrl+Z belongs to the field itself, not the page's history: a field in a dialog, or in a box marked
 * `data-own-undo` (an AI instruction, the CV text, an API key), whose text is not part of the config.
 */
export const ownUndo = (target: EventTarget | null) =>
  !!(target as Element | null)?.closest?.('dialog, [data-own-undo]');
