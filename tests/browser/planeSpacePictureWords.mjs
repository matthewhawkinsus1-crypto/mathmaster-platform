// The picture in words, as a screen reader meets it: the picture's one-sentence name, then the pieces of the list
// its aria-details points at, in order. For the Plane Space browser checks.
export const pictureWords = (canvas) => canvas.evaluate((node) => {
  const list = document.getElementById(node.getAttribute('aria-details') || '');
  return [node.getAttribute('aria-label'), ...(list ? [...list.querySelectorAll('li')].map((item) => item.textContent) : [])].join(' ');
});
