import { createWorker } from "tesseract.js";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import { createCanvas } from "@napi-rs/canvas";

import Document from "../models/Document.js";
import { fetchCloudinaryFileBuffer } from "../config/cloudinary.js";

const MIN_EMBEDDED_TEXT_CHARS = 30;

/**
 * Retrieve raw bytes of a document securely from Cloudinary private storage.
 */
const loadDocumentBuffer = async (document) => {
  if (document.storageProvider === "Cloudinary" && document.storageKey) {
    return fetchCloudinaryFileBuffer(document.storageKey, {
      resourceType: document.cloudinaryResourceType || "image",
      mimeType: document.mimeType,
    });
  }

  throw new Error("Unsupported or missing Cloudinary document storage reference");
};

/**
 * Render a pdfjs page to a PNG buffer using @napi-rs/canvas for Tesseract OCR.
 */
const renderPdfPageToPng = async (pdfPage, scale = 2.0) => {
  const viewport = pdfPage.getViewport({ scale });
  const canvas = createCanvas(
    Math.ceil(viewport.width),
    Math.ceil(viewport.height)
  );
  const context = canvas.getContext("2d");

  await pdfPage.render({
    canvasContext: context,
    viewport,
  }).promise;

  return canvas.toBuffer("image/png");
};

/**
 * Run Tesseract.js OCR on an image buffer.
 */
const runTesseractOnBuffer = async (worker, imageBuffer) => {
  const { data } = await worker.recognize(imageBuffer);
  const text = (data?.text || "").trim();
  const confidence =
    typeof data?.confidence === "number"
      ? Number(Math.min(1, Math.max(0, data.confidence / 100)).toFixed(2))
      : null;

  return { text, confidence };
};

/**
 * Process a PDF document page by page:
 * - Uses embedded text if available (text-based PDF)
 * - Falls back to rendering + Tesseract OCR for scanned pages
 */
const extractPdfPages = async (pdfBuffer, language = "eng") => {
  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(pdfBuffer),
    useSystemFonts: true,
    disableFontFace: true,
  });

  const pdfDoc = await loadingTask.promise;
  const pageCount = pdfDoc.numPages;
  const pageTexts = [];
  let worker = null;

  try {
    for (let pageNum = 1; pageNum <= pageCount; pageNum += 1) {
      const page = await pdfDoc.getPage(pageNum);
      const textContent = await page.getTextContent();
      const embeddedText = textContent.items
        .map((item) => item.str || "")
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();

      if (embeddedText.length >= MIN_EMBEDDED_TEXT_CHARS) {
        pageTexts.push({
          pageNumber: pageNum,
          text: embeddedText,
          source: "PDF_TEXT",
          confidence: 0.98,
        });
      } else {
        if (!worker) {
          worker = await createWorker(language);
        }
        const pngBuffer = await renderPdfPageToPng(page);
        const ocrResult = await runTesseractOnBuffer(worker, pngBuffer);

        pageTexts.push({
          pageNumber: pageNum,
          text: ocrResult.text,
          source: "OCR",
          confidence: ocrResult.confidence,
        });
      }
    }
  } finally {
    if (worker) {
      await worker.terminate();
    }
    await pdfDoc.destroy();
  }

  return { pageCount, pageTexts };
};

/**
 * Process an image (JPG/JPEG/PNG) using Tesseract.js.
 */
const extractImageText = async (imageBuffer, language = "eng") => {
  const worker = await createWorker(language);
  try {
    const ocrResult = await runTesseractOnBuffer(worker, imageBuffer);
    return {
      pageCount: 1,
      pageTexts: [
        {
          pageNumber: 1,
          text: ocrResult.text,
          source: "OCR",
          confidence: ocrResult.confidence,
        },
      ],
    };
  } finally {
    await worker.terminate();
  }
};

/**
 * Main OCR orchestration service for a Document record.
 * Updates document status safely and preserves original uploaded file on failure.
 */
export const performDocumentOcr = async (document, language = "eng") => {
  await Document.findByIdAndUpdate(document._id, {
    ocrStatus: "PROCESSING",
    processingStatus: "PROCESSING",
  });

  try {
    const fileBuffer = await loadDocumentBuffer(document);

    const result =
      document.mimeType === "application/pdf"
        ? await extractPdfPages(fileBuffer, language)
        : await extractImageText(fileBuffer, language);

    const nonEmptyPages = result.pageTexts.filter(
      (p) => p.text && p.text.trim().length > 0
    );

    if (nonEmptyPages.length === 0) {
      throw new Error(
        "OCR completed but extracted no readable text. Document may be blank or too low resolution."
      );
    }

    const rawText = result.pageTexts
      .map((p) => `[Page ${p.pageNumber}]\n${p.text || ""}`)
      .join("\n\n")
      .trim();

    await Document.findByIdAndUpdate(document._id, {
      ocrStatus: "COMPLETED",
      pageCount: result.pageCount,
    });

    return {
      rawText,
      pageTexts: result.pageTexts,
      pageCount: result.pageCount,
      ocrLanguage: language,
    };
  } catch (error) {
    await Document.findByIdAndUpdate(document._id, {
      ocrStatus: "FAILED",
      processingStatus: "FAILED",
    });
    throw error;
  }
};
