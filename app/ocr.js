import { createWorker, OEM } from "tesseract.js";

export async function startOCR() {
  const base = window.location.origin + "/ocr";
  const worker = await createWorker("eng", OEM.LSTM_ONLY, {
    workerPath: base + "/worker.min.js",
    corePath: base,
    langPath: base,
    workerBlobURL: false,
    errorHandler: () => {}, // Handle rejected jobs in the export UI.
  });
  return {
    async addLayer(pdf, page, image) {
      // Only the finished flattened page reaches the recognition worker.
      const { data } = await worker.recognize(
        image,
        { pdfTextOnly: true },
        { pdf: true, text: true },
      );
      if (!data.text.trim()) return false;
      const [layer] = await pdf.embedPdf(data.pdf, [0]);
      page.drawPage(layer, page.getSize());
      await layer.embed();
      return true;
    },
    stop: () => worker.terminate(),
  };
}
