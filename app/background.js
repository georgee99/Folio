// Sample the unedited page without reading a full-resolution image into JS.
export function background(canvas, view, box) {
  const tile = document.createElement("canvas");
  const sx = canvas.width / view.width,
    sy = canvas.height / view.height;
  tile.width = Math.min(96, Math.ceil(box.w * sx));
  tile.height = Math.min(96, Math.ceil(box.h * sy));
  const ctx = tile.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    canvas,
    box.x * sx,
    box.y * sy,
    box.w * sx,
    box.h * sy,
    0,
    0,
    tile.width,
    tile.height,
  );
  const pixels = ctx.getImageData(0, 0, tile.width, tile.height).data;
  const count = pixels.length / 4;
  // Channel medians ignore minority foreground text. Require an actual
  // majority close to the candidate to reject photos and mixed backgrounds.
  const rgb = [0, 1, 2].map((channel) => {
    const values = new Uint8Array(count);
    for (let i = 0; i < count; i++) values[i] = pixels[i * 4 + channel];
    return values.sort()[Math.floor(count / 2)];
  });
  let matches = 0;
  for (let i = 0; i < pixels.length; i += 4) {
    if (rgb.every((value, c) => Math.abs(value - pixels[i + c]) <= 8))
      matches++;
  }
  if (matches < count * 0.65) return null;
  return "#" + rgb.map((v) => v.toString(16).padStart(2, "0")).join("");
}
