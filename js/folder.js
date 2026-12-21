// Pixel-art open folder, shared by the Showcases page and project pages.
window.folderSVG = () => {
  const K = '#000', G = '#808080', L = '#fff', O = '#8a8532', D = 'url(#fd)';
  const r = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  let s = '';
  // back: tab, body, light edge, shadow on the right
  s += r(8, 1, 8, 4, D) + r(6, 2, 11, 3, D) + r(4, 4, 25, 20, D);
  s += r(7, 0, 9, 1, G) + r(6, 1, 1, 1, G) + r(16, 1, 1, 1, G) + r(5, 2, 1, 1, G) + r(17, 2, 1, 1, G) + r(4, 3, 1, 1, G) + r(18, 3, 1, 1, G) + r(3, 4, 1, 6, G) + r(19, 4, 11, 1, G);
  s += r(7, 1, 9, 1, L) + r(6, 2, 1, 1, L) + r(5, 3, 1, 1, L) + r(4, 4, 1, 6, L) + r(18, 5, 11, 1, L);
  s += r(29, 5, 1, 21, O) + r(30, 6, 2, 21, K);
  // front flap leans out to the left, one step at a time
  [[0, 10, 5], [1, 15, 4], [2, 19, 4], [3, 23, 2]].forEach(([x, y, h], i) => {
    s += r(x, y, 1, h, G) + r(x + 1, y, 25, h, D) + r(x + 25, y + (i ? 0 : 1), i ? 1 : 2, h, K);
  });
  s += r(1, 9, 26, 1, G) + r(1, 10, 25, 1, L) + r(1, 11, 1, 4, L);
  s += r(4, 25, 26, 1, O) + r(4, 26, 28, 1, K);
  return `<svg viewBox="0 0 32 27" shape-rendering="crispEdges" aria-hidden="true"><defs><pattern id="fd" width="1" height="1" patternUnits="userSpaceOnUse"><rect width="1" height="1" fill="#f7f580"/><rect width=".5" height=".5" fill="#cfcb62"/><rect x=".5" y=".5" width=".5" height=".5" fill="#cfcb62"/></pattern></defs>${s}</svg>`;
};
