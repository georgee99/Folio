import { copyFileSync, mkdirSync } from "node:fs";
copyFileSync(
  "node_modules/pdfjs-dist/build/pdf.worker.min.mjs",
  "public/pdf.worker.min.mjs",
);

mkdirSync("public/ocr", { recursive: true });
for (const [path, name] of [
  ["tesseract.js/dist/worker.min.js", "worker.min.js"],
  [
    "@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
    "eng.traineddata.gz",
  ],
  ...["lstm", "simd-lstm"].map((type) => {
    const file = "tesseract-core-" + type + ".wasm.js";
    return ["tesseract.js-core/" + file, file];
  }),
]) {
  copyFileSync("node_modules/" + path, "public/ocr/" + name);
}
