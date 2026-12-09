/**
 * Body scroll lock shared by every dialog. Counts nested locks so closing
 * one dialog doesn't unlock the page while another is still open.
 */
let locks = 0;

export function lockScroll(): void {
  locks += 1;
  if (locks !== 1) return;
  const root = document.documentElement;
  // Keep the page from shifting sideways when the scrollbar disappears
  const scrollbarWidth = window.innerWidth - root.clientWidth;
  root.style.setProperty("--scrollbar-width", `${scrollbarWidth}px`);
  root.setAttribute("data-scroll-lock", "");
}

export function unlockScroll(): void {
  locks = Math.max(0, locks - 1);
  if (locks !== 0) return;
  const root = document.documentElement;
  root.removeAttribute("data-scroll-lock");
  root.style.removeProperty("--scrollbar-width");
}
