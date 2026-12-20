// Shared by the Img component and the build step that writes the WebP files,
// so the srcset always points at files that exist.
export const BREAKPOINTS = [480, 960, 1600];
export function widthsFor(orig) {
  const ws = BREAKPOINTS.filter((w) => w < orig);
  ws.push(Math.min(orig, 1600));
  return [...new Set(ws)];
}
export const variantPath = (src, w) => `/_img${src.replace(/^\/uploads/, '').replace(/\.(jpe?g|png)$/i, '')}-${w}.webp`;
export const optimizable = (src) => typeof src === 'string' && /^\/uploads\/.+\.(jpe?g|png)$/i.test(src);
