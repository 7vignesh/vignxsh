/** Tiny event bus so any button can open the command palette. */
export const OPEN_PALETTE_EVENT = 'open-command-palette';

export function openCommandPalette() {
  window.dispatchEvent(new Event(OPEN_PALETTE_EVENT));
}
