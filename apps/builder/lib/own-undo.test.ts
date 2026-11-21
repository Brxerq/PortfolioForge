import { describe, expect, it } from 'vitest';
import { ownUndo } from '../components/own-undo';

// No DOM here: an element is what `closest` finds for the selector.
const inside = (match: boolean) => ({ closest: (s: string) => (s === 'dialog, [data-own-undo]' && match ? {} : null) });

describe('ownUndo', () => {
  it('leaves Ctrl+Z to a field in a dialog or a box with its own undo', () => {
    expect(ownUndo(inside(true) as unknown as EventTarget)).toBe(true);
  });
  it('keeps the page Undo for config fields and for the window', () => {
    expect(ownUndo(inside(false) as unknown as EventTarget)).toBe(false);
    expect(ownUndo(null)).toBe(false);
    expect(ownUndo({} as EventTarget)).toBe(false);
  });
});
