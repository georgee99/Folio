import { downloadName } from "./filename.mjs";
import { setupSignature } from "./signature";
import { background } from "./background";
import {
  createIcons,
  FileText,
  FolderOpen,
  Download,
  MousePointer2,
  Hand,
  SquareDashedMousePointer,
  Bold,
  Italic,
  Palette,
  Pipette,
  Signature,
  Undo2,
  Redo2,
  Trash2,
  LockKeyhole,
  PencilLine,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Maximize,
} from "lucide";
import * as pdfjs from "pdfjs-dist";
import { PDFDocument } from "pdf-lib";
pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
export function mount() {
  const controller = new AbortController();
  createIcons({
    icons: {
      FileText,
      FolderOpen,
      Download,
      MousePointer2,
      Hand,
      SquareDashedMousePointer,
      Bold,
      Italic,
      Palette,
      Pipette,
      Signature,
      Undo2,
      Redo2,
      Trash2,
      LockKeyhole,
      PencilLine,
      ChevronLeft,
      ChevronRight,
      Minus,
      Plus,
      Maximize,
    },
  });
  const $ = (id) => document.getElementById(id),
    paper = $("paper"),
    panes = [...document.querySelectorAll("article")];
  let doc,
    num = 1,
    zoom = 1,
    scale,
    view,
    boxes = [],
    past = [],
    future = [],
    selected,
    drawing = true,
    revision = 0;
  let style = {
    font: "Arial",
    size: 14,
    color: "#18242e",
    fill: "#ffffff",
    bold: false,
    italic: false,
  };
  const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
  for (const pane of panes)
    pane.onscroll = () => {
      const other = panes.find((p) => p !== pane);
      other.scrollTo(pane.scrollLeft, pane.scrollTop);
    };
  async function load(data, name) {
    try {
      const pdf = await pdfjs.getDocument({
        data,
        isEvalSupported: false,
        password: "",
      }).promise;
      showOriginal(false);
      doc = pdf;
      num = zoom = 1;
      boxes = [];
      past = [];
      future = [];
      $("name").textContent = name;
      await render();
    } catch (e) {
      console.error(e);
      alert("Could not read this PDF. Try an unlocked PDF.");
    }
  }
  $("open").onclick = () => $("file").click();
  $("file").onchange = async (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (
      f &&
      (!boxes.length || confirm("Replace this PDF and discard unsaved edits?"))
    )
      load(await f.arrayBuffer(), f.name);
  };
  async function render() {
    const id = ++revision;
    selected = null;
    view = null;
    refresh();
    const page = await doc.getPage(num);
    const v = page.getViewport({ scale: 1 }),
      canvas = document.createElement("canvas");
    const big = page.getViewport({
      scale: Math.min(3, 4000 / Math.max(v.width, v.height)),
    });
    canvas.width = big.width;
    canvas.height = big.height;
    await page.render({ canvasContext: canvas.getContext("2d"), viewport: big })
      .promise;
    if (id !== revision) return;
    view = v;
    panes.forEach((p) => {
      const c = p.querySelector("canvas");
      c.width = canvas.width;
      c.height = canvas.height;
      c.getContext("2d").drawImage(canvas, 0, 0);
      p.scrollTo(0, 0);
    });
    layout();
  }
  function layout() {
    if (!view) return;
    const w =
      (panes[0].clientWidth -
        2 * parseFloat(getComputedStyle(panes[0]).paddingLeft)) *
      zoom;
    scale = w / view.width;
    panes.forEach((p) => (p.firstElementChild.style.width = w + "px"));
    $("zoom").value = Math.round(zoom * 100);
    refresh();
  }
  const field = $("zoom");
  field.onfocus = () => field.select();
  field.onblur = () => {
    const value = field.value.trim().replace(/%$/, "").trim();
    if (/^\d+$/.test(value)) zoom = clamp(Number(value), 50, 400) / 100;
    field.value = Math.round(zoom * 100);
    layout();
  };
  field.onkeydown = (e) => {
    if (e.key === "Escape" || e.key === "Enter") {
      e.stopPropagation();
      if (e.key === "Escape") field.value = Math.round(zoom * 100);
      field.blur();
    }
  };
  const panel = $("colours");
  panel.ontoggle = () => {
    if (!panel.matches(":popover-open")) return;
    const rect = $("palette").getBoundingClientRect();
    panel.style.left =
      clamp(
        rect.left + rect.width / 2 - panel.offsetWidth / 2,
        8,
        innerWidth - panel.offsetWidth - 8,
      ) + "px";
    panel.style.top =
      Math.min(rect.bottom + 6, innerHeight - panel.offsetHeight - 8) + "px";
    $("feedback").textContent = selected
      ? ""
      : "Select a box to match its background.";
  };
  function matchBackground(status) {
    if (!selected || !view) return;
    const fill = background(panes[0].querySelector("canvas"), view, selected);
    if (!fill) {
      status.textContent =
        "No clear background colour. Choose a fill manually.";
      return;
    }
    if (selected.fill !== fill) {
      remember();
      selected.fill = style.fill = fill;
      refresh();
    }
    status.textContent = "Matched " + fill.toUpperCase();
  }
  $("match").onclick = () => matchBackground($("feedback"));
  // A quick tap after a drag may not generate a compatibility click.
  $("quickMatch").onpointerup = (e) => {
    if (e.pointerType === "touch" && e.isPrimary)
      matchBackground($("boxStatus"));
  };
  $("quickMatch").onclick = (e) => {
    if (e.pointerType !== "touch") matchBackground($("boxStatus"));
  };
  function editText() {
    const input = paper.querySelector(".chosen textarea");
    if (!input) return;
    input.readOnly = false;
    input.focus();
  }
  $("editText").onclick = editText;
  $("doneBox").onclick = () => {
    selected = null;
    refresh();
  };
  let width = window.innerWidth;
  window.addEventListener(
    "resize",
    () => {
      if (width === window.innerWidth) return;
      width = window.innerWidth;
      layout();
    },
    { signal: controller.signal },
  );
  for (const [id, n] of Object.entries({ minus: -0.25, plus: 0.25, fit: 0 }))
    $(id).onclick = () => {
      zoom = n ? clamp(zoom + n, 0.5, 4) : 1;
      layout();
    };
  $("prev").onclick = () => {
    num--;
    render();
  };
  $("next").onclick = () => {
    num++;
    render();
  };
  function remember() {
    past.push(structuredClone(boxes));
    future = [];
    if (past.length > 100) past.shift();
  }
  function restore(from, to) {
    if (!from.length) return;
    to.push(boxes);
    boxes = from.pop();
    selected = null;
    refresh();
  }
  $("undo").onclick = () => restore(past, future);
  $("redo").onclick = () => restore(future, past);
  $("trash").onclick = () => {
    if (selected) {
      remember();
      boxes = boxes.filter((b) => b !== selected);
      selected = null;
      refresh();
    }
  };
  setupSignature($, ({ signature, ratio }) => {
    if (!view) return;
    showOriginal(false);
    mode(false);
    const page = paper.getBoundingClientRect(),
      pane = panes[1].getBoundingClientRect();
    const cx =
      ((Math.max(page.left, pane.left) + Math.min(page.right, pane.right)) / 2 -
        page.left) /
      scale;
    const cy =
      ((Math.max(page.top, pane.top) + Math.min(page.bottom, pane.bottom)) / 2 -
        page.top) /
      scale;
    const w = Math.min(
        180,
        view.width * 0.55,
        (view.height * 0.3) / ratio,
        (pane.width * 0.65) / scale,
        (pane.height * 0.45) / (scale * ratio),
      ),
      h = w * ratio;
    remember();
    selected = {
      page: num,
      signature,
      w,
      h,
      x: clamp(cx - w / 2, 0, view.width - w),
      y: clamp(cy - h / 2, 0, view.height - h),
    };
    boxes.push(selected);
    refresh();
    paper
      .querySelector(".chosen")
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  });
  function controls() {
    $("sign").disabled = !view;
    const signing = Boolean(selected?.signature);
    for (const k of [...Object.keys(style), "palette"]) $(k).disabled = signing;
    $("quickMatch").hidden = $("editText").hidden = signing;
    if (signing)
      $("boxStatus").textContent = "Drag to move · Pull the corner to resize";
    for (const k of ["font", "size", "color", "fill"]) $(k).value = style[k];
    for (const k of ["bold", "italic"])
      $(k).classList.toggle("active", style[k]);
    $("undo").disabled = !past.length;
    $("redo").disabled = !future.length;
    $("trash").disabled = $("match").disabled = !selected;
    $("prev").disabled = num <= 1;
    $("next").disabled = num >= doc.numPages;
    $("page").textContent = num + " / " + doc.numPages;
    $("minus").disabled = zoom <= 0.5;
    $("plus").disabled = zoom >= 4;
  }
  for (const k of Object.keys(style)) {
    const toggle = typeof style[k] === "boolean";
    $(k)[toggle ? "onclick" : "onchange"] = () => {
      $("feedback").textContent = "";
      style[k] = toggle
        ? !style[k]
        : k === "size"
          ? clamp(+$(k).value, 5, 200)
          : $(k).value;
      if (selected) {
        remember();
        selected[k] = style[k];
      }
      refresh();
    };
  }
  const compact = matchMedia(
    "(max-width: 760px), (max-height: 500px) and (pointer: coarse)",
  );
  const touch = matchMedia("(pointer: coarse)");
  function showOriginal(original) {
    document.querySelector("main").classList.toggle("show-original", original);
    $("original").setAttribute("aria-pressed", String(original));
    $("edited").setAttribute("aria-pressed", String(!original));
  }
  $("original").onclick = () => showOriginal(true);
  $("edited").onclick = () => showOriginal(false);
  function mode(on, keepSelection = false) {
    paper.style.touchAction = on ? "none" : "auto";
    $("draw").setAttribute("aria-pressed", String(on));
    $("select").setAttribute("aria-pressed", String(!on));
    drawing = on;
    $("draw").classList.toggle("active", on);
    $("select").classList.toggle("active", !on);
    paper.style.cursor = on ? "crosshair" : "default";
    if (!keepSelection) {
      selected = null;
      refresh();
    }
  }
  if (compact.matches || touch.matches) mode(false, true);
  $("draw").onclick = () => {
    showOriginal(false);
    mode(true);
  };
  $("select").onclick = () => mode(false);
  const font = (b, s) =>
    (b.italic ? "italic " : "") +
    (b.bold ? "bold " : "") +
    b.size * s +
    "px/" +
    b.size * s * 1.15 +
    'px "' +
    b.font +
    '"';
  function choose(b) {
    selected = b;
    if (!b.signature) for (const k in style) style[k] = b[k];
    controls();
  }
  function refresh(focus = false) {
    $("boxStatus").textContent = "";
    paper.querySelectorAll(".box").forEach((el) => el.remove());
    if (!doc) return;
    controls();
    if (!view) return;
    boxes
      .filter((b) => b.page === num)
      .forEach((b) => {
        const el = document.createElement("div"),
          a = document.createElement("textarea");
        el.className = "box" + (selected === b ? " chosen" : "");
        el.style.cssText =
          "left:" +
          b.x * scale +
          "px;top:" +
          b.y * scale +
          "px;width:" +
          b.w * scale +
          "px;height:" +
          b.h * scale +
          "px";
        el.box = b;
        if (b.signature) {
          el.classList.add("signature");
          const img = new Image();
          img.alt = "Signature";
          img.draggable = false;
          img.src = b.signature;
          el.append(img);
        } else {
          a.value = b.text;
          // A touch selection must not bring up the keyboard or shift Safari's viewport.
          a.readOnly = touch.matches;
          a.wrap = "off";
          a.spellcheck = false;
          a.setAttribute("aria-label", "Replacement text");
          // Keep the input at least 16px to avoid iOS zooming the whole page on focus.
          const factor = touch.matches ? Math.max(1, 16 / (b.size * scale)) : 1;
          a.style.font = font(b, scale * factor);
          a.style.transformOrigin = "top left";
          a.style.transform = "scale(" + 1 / factor + ")";
          a.style.width = a.style.height = factor * 100 + "%";
          a.style.color = b.color;
          a.style.backgroundColor = el.style.backgroundColor = b.fill;
          a.oninput = () => {
            remember();
            b.text = a.value;
            controls();
          };
          a.onblur = () => {
            a.scrollTo(0, 0);
            a.readOnly = touch.matches;
          };
          el.append(a);
        }
        paper.append(el);
        if (b === selected) {
          el.insertAdjacentHTML(
            "beforeend",
            '<em title="Move">⠿</em><b title="Resize"></b>',
          );
          if (focus && !b.signature) a.focus({ preventScroll: !touch.matches });
        }
      });
  }
  function point(e) {
    const r = paper.getBoundingClientRect();
    return [
      clamp((e.clientX - r.left) / scale, 0, view.width),
      clamp((e.clientY - r.top) / scale, 0, view.height),
    ];
  }
  paper.onpointerdown = (e) => {
    if (!view || !e.isPrimary || e.button !== 0) return;
    const el = e.target.closest(".box"),
      b = el?.box;
    if (b && b === selected && e.target.tagName === "TEXTAREA") {
      if (e.target.readOnly) editText();
      return;
    }
    if (!b && !drawing) {
      selected = null;
      refresh();
      return;
    }
    e.preventDefault();
    const [x, y] = point(e),
      old = { ...b },
      resize = e.target.tagName === "B";
    let changed = false;
    if (b) choose(b);
    else selected = null;
    refresh();
    paper.setPointerCapture(e.pointerId);
    paper.onpointermove = (m) => {
      const [u, v] = point(m),
        dx = u - x,
        dy = v - y;
      if (!changed) {
        if (Math.hypot(dx, dy) * scale < 3) return;
        remember();
        changed = true;
        if (!b) {
          selected = { ...style, page: num, text: "" };
          boxes.push(selected);
        }
      }
      if (!b)
        Object.assign(selected, {
          x: Math.min(x, u),
          y: Math.min(y, v),
          w: Math.abs(dx),
          h: Math.abs(dy),
        });
      else if (resize && b.signature) {
        const factor = clamp(
          1 + (dx * old.w + dy * old.h) / (old.w ** 2 + old.h ** 2),
          12 / Math.max(old.w, old.h),
          Math.min((view.width - b.x) / old.w, (view.height - b.y) / old.h),
        );
        b.w = old.w * factor;
        b.h = old.h * factor;
      } else if (resize) {
        b.w = clamp(old.w + dx, 4, view.width - b.x);
        b.h = clamp(old.h + dy, 4, view.height - b.y);
      } else {
        b.x = clamp(old.x + dx, 0, view.width - b.w);
        b.y = clamp(old.y + dy, 0, view.height - b.h);
      }
      refresh();
    };
    paper.onpointerup = paper.onpointercancel = () => {
      paper.onpointermove = paper.onpointerup = paper.onpointercancel = null;
      if (!b && !changed) {
        remember();
        selected = {
          ...style,
          page: num,
          text: "",
          x,
          y,
          w: 150,
          h: style.size * 1.4,
        };
        boxes.push(selected);
      }
      if (!b) {
        const s = selected;
        s.w = Math.min(view.width, Math.max(10, s.w));
        s.h = Math.min(view.height, Math.max(5, s.h));
        s.x = Math.min(s.x, view.width - s.w);
        s.y = Math.min(s.y, view.height - s.h);
      }
      if (!b && (compact.matches || e.pointerType === "touch"))
        mode(false, true);
      refresh(!touch.matches && e.pointerType !== "touch" && (!changed || !b));
      if (touch.matches && selected)
        paper
          .querySelector(".chosen")
          ?.scrollIntoView({ block: "nearest", inline: "nearest" });
    };
  };
  document.addEventListener(
    "pointerdown",
    (e) => {
      // Selecting a box replaces its textarea before this event bubbles.
      // The original event path still includes the paper after that replacement.
      if (
        selected &&
        !e
          .composedPath()
          .some((node) =>
            node.matches?.("#paper,nav,footer,#boxActions,#colours"),
          )
      ) {
        selected = null;
        refresh();
      }
    },
    { signal: controller.signal },
  );
  const keyHandler = (e) => {
    if ($("signatureDialog").open) return;
    if (e.key === "Escape" && !$("colours").matches(":popover-open")) {
      selected = null;
      refresh();
    }
    if (e.target.tagName === "INPUT") return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      $(e.shiftKey ? "redo" : "undo").click();
    }
    if (e.key === "Delete" && e.target.tagName !== "TEXTAREA")
      $("trash").click();
  };
  $("downloads").ontoggle = () => {
    const menu = $("downloads");
    if (!menu.matches(":popover-open")) return;
    const rect = $("save").getBoundingClientRect();
    menu.style.top = rect.bottom + 6 + "px";
    menu.style.left = Math.max(6, rect.right - menu.offsetWidth) + "px";
  };
  $("standardDownload").onclick = () => exportPDF(false);
  $("ocrDownload").onclick = () => exportPDF(true);
  async function exportPDF(withOCR) {
    $("downloads").hidePopover();
    let ocr,
      recognized = false;
    const btn = $("save");
    if (!doc) return;
    btn.disabled = true;
    $("open").disabled = true;
    try {
      const edits = structuredClone(boxes),
        source = doc,
        name = $("name").textContent;
      if (withOCR) {
        $("saveLabel").textContent = "Loading OCR";
        const { startOCR } = await import("./ocr");
        ocr = await startOCR();
      }
      // Start empty. Never copy source streams, OCR layers, forms, or attachments.
      const pdf = await PDFDocument.create();
      const canvas = document.createElement("canvas");
      for (let n = 1; n <= source.numPages; n++) {
        $("saveLabel").textContent =
          (ocr ? "OCR " : "Saving ") + n + "/" + source.numPages;
        const original = await source.getPage(n);
        const { width, height } = original.getViewport({ scale: 1 });
        const viewport = original.getViewport({
          scale: Math.min(3, 4000 / Math.max(width, height)),
        });
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext("2d", { alpha: false });
        await original.render({ canvasContext: ctx, viewport }).promise;
        const sx = canvas.width / width,
          sy = canvas.height / height;
        for (const b of edits) {
          if (b.page !== n) continue;
          if (b.signature) {
            const img = new Image();
            img.src = b.signature;
            await img.decode();
            ctx.drawImage(img, b.x * sx, b.y * sy, b.w * sx, b.h * sy);
            continue;
          }
          // Round outward so partially covered edge pixels cannot bleed through.
          const x = Math.floor(b.x * sx),
            y = Math.floor(b.y * sy);
          const w = Math.ceil((b.x + b.w) * sx) - x,
            h = Math.ceil((b.y + b.h) * sy) - y;
          ctx.save();
          ctx.fillStyle = b.fill;
          ctx.fillRect(x, y, w, h);
          ctx.beginPath();
          ctx.rect(x, y, w, h);
          ctx.clip();
          ctx.scale(sx, sy);
          ctx.fillStyle = b.color;
          ctx.font = font(b, 1);
          b.text
            .split("\n")
            .forEach((line, i) =>
              ctx.fillText(line, b.x, b.y + (0.92 + i * 1.15) * b.size),
            );
          ctx.restore();
        }
        // Encode only the final composited pixels, one image per page.
        const image = await new Promise((resolve) =>
          canvas.toBlob(resolve, "image/png"),
        );
        canvas.width = canvas.height = 0;
        const png = await pdf.embedPng(await image.arrayBuffer());
        const output = pdf.addPage([width, height]);
        output.drawImage(png, { x: 0, y: 0, width, height });
        await png.embed();
        if (ocr && (await ocr.addLayer(pdf, output, image))) recognized = true;
      }
      if (ocr && !recognized)
        alert("No text was recognised. The PDF will contain images only.");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(
        new Blob([await pdf.save()], { type: "application/pdf" }),
      );
      a.download = downloadName(name);
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    } catch (e) {
      console.error(e);
      alert(
        withOCR
          ? "OCR export failed. Try Download PDF for an image-only copy."
          : "Export failed. No PDF was saved. Try a smaller document.",
      );
    } finally {
      ocr?.stop();
      $("saveLabel").textContent = "Download PDF";
      $("open").disabled = false;
      btn.disabled = false;
    }
  }
  window.addEventListener("keydown", keyHandler, { signal: controller.signal });
  const sample = "Dolomites Itinerary.pdf";
  fetch("/" + sample)
    .then((r) => r.arrayBuffer())
    .then((data) => {
      if (!controller.signal.aborted && !doc) load(data, sample);
    });
  return () => {
    revision++;
    controller.abort();
    doc?.destroy();
  };
}
