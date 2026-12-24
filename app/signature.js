import "@fontsource/allura/400.css";
import "@fontsource/caveat/400.css";
import "@fontsource/great-vibes/400.css";

// Trim whitespace while preserving transparent pixels between strokes.
function crop(canvas) {
  const { width, height } = canvas;
  const pixels = canvas.getContext("2d").getImageData(0, 0, width, height).data;
  let left = width,
    top = height,
    right = -1,
    bottom = -1;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      if (!pixels[(y * width + x) * 4 + 3]) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  if (right < 0) return null;
  const result = document.createElement("canvas");
  result.width = right - left + 13;
  result.height = bottom - top + 13;
  result.getContext("2d").drawImage(canvas, 6 - left, 6 - top);
  return { signature: result.toDataURL(), ratio: result.height / result.width };
}

export function setupSignature($, place) {
  const dialog = $("signatureDialog"),
    name = $("signName"),
    font = $("signFont"),
    pad = $("signPad"),
    preview = $("signPreview"),
    add = $("addSign");
  const ink = "#142b48";
  let drawing = false,
    strokes = [],
    pointer = null,
    revision = 0;
  function redraw() {
    const ctx = pad.getContext("2d");
    ctx.clearRect(0, 0, pad.width, pad.height);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 8;
    ctx.lineJoin = ctx.lineCap = "round";
    for (const points of strokes) {
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      // Smooth sparse touch samples while keeping both stroke endpoints.
      for (let i = 1; i < points.length - 1; i++) {
        const [x, y] = points[i],
          [u, v] = points[i + 1];
        ctx.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2);
      }
      ctx.lineTo(...points.at(-1));
      ctx.stroke();
    }
    $("undoStroke").disabled = $("clearSign").disabled = !strokes.length;
    if (drawing) add.disabled = !strokes.length;
  }
  function extend(e) {
    const r = pad.getBoundingClientRect();
    strokes
      .at(-1)
      .push([
        ((e.clientX - r.left) * pad.width) / r.width,
        ((e.clientY - r.top) * pad.height) / r.height,
      ]);
    redraw();
  }
  pad.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    e.preventDefault();
    pointer = e.pointerId;
    pad.setPointerCapture(pointer);
    strokes.push([]);
    extend(e);
  };
  pad.onpointermove = (e) => {
    if (pointer === e.pointerId) extend(e);
  };
  pad.onlostpointercapture = () => {
    pointer = null;
  };
  $("undoStroke").onclick = () => {
    strokes.pop();
    redraw();
  };
  $("clearSign").onclick = () => {
    strokes = [];
    redraw();
  };
  async function generate() {
    const id = ++revision,
      ctx = preview.getContext("2d"),
      text = name.value.trim();
    add.disabled = true;
    ctx.clearRect(0, 0, preview.width, preview.height);
    if (!text) return;
    const family = '200px "' + font.value + '"';
    await document.fonts.load(family, text);
    if (id !== revision) return;
    ctx.font = family;
    const m = ctx.measureText(text),
      w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight,
      h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    if (!w || !h) return;
    const scale = Math.min(1.35, 1320 / w, 360 / h);
    ctx.save();
    ctx.translate(720, 210);
    ctx.scale(scale, scale);
    ctx.fillStyle = ink;
    ctx.fillText(
      text,
      m.actualBoundingBoxLeft - w / 2,
      m.actualBoundingBoxAscent - h / 2,
    );
    ctx.restore();
    add.disabled = false;
  }
  name.oninput = font.onchange = generate;
  function switchMode(draw) {
    drawing = draw;
    revision++;
    $("typedSign").hidden = draw;
    $("drawnSign").hidden = !draw;
    $("byName").setAttribute("aria-pressed", !draw);
    $("byHand").setAttribute("aria-pressed", draw);
    if (draw) redraw();
    else generate();
  }
  $("byName").onclick = () => switchMode(false);
  $("byHand").onclick = () => switchMode(true);
  $("cancelSign").onclick = () => dialog.close();
  dialog.onclose = () => {
    revision++;
    pointer = null;
    name.value = "";
    strokes = [];
    redraw();
    preview.getContext("2d").clearRect(0, 0, 1440, 420);
  };
  add.onclick = () => {
    const mark = crop(drawing ? pad : preview);
    if (!mark) return;
    dialog.close();
    place(mark);
  };
  $("sign").onclick = () => {
    switchMode(false);
    dialog.showModal();
  };
}
