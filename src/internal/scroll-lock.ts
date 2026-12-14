/**
 * Holds the page still while something covers it — a phone menu — so a swipe
 * on that thing does not move the page underneath.
 *
 * The lock goes on `<html>` alone. With `overflow: hidden` on `<body>` as
 * well, the body becomes a scroll container of its own: a sticky header then
 * sticks to the body, which does not scroll, rather than to the screen, and on
 * a page already scrolled down it leaves the screen — taking with it the very
 * button that would close the menu.
 *
 * Counted, so two holders release the page only when both have let go, and
 * the page's own inline `overflow` comes back as it was.
 */
let holders = 0;
let previous = '';

export function lockScroll(): void {
  if (holders++ > 0) return;
  const root = document.documentElement;
  previous = root.style.overflow;
  root.style.overflow = 'hidden';
}

export function unlockScroll(): void {
  if (holders === 0) return;
  if (--holders > 0) return;
  document.documentElement.style.overflow = previous;
}
