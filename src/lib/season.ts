export function isXmasSeason(): boolean {
  return typeof document !== 'undefined' && document.documentElement.getAttribute('data-season') === 'xmas';
}
