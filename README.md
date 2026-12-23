# Folio

Side-by-side PDF editing with the Next.js App Router. Open a PDF, drag a white text box over the edited page, type, and download a copy. Use the top handle to move a box and its lower right corner to resize it.

PDF.js renders locally in your browser. Each download is a fresh image-only PDF. Folio paints opaque fills and replacement text onto each page before embedding its pixels. The original text layer, metadata, attachments, links and interactive forms are not copied. This also removes text selection, search and screen-reader text throughout the document. Files may grow. Fully cover sensitive information with a margin and inspect the downloaded pages before sharing. Visible content can still be read by OCR. Previously downloaded files are unchanged.

## Development

Use Node.js 24 and npm. Run `npm ci` followed by `npm run dev`. Open http://localhost:3000.

## Production

Run `npm run build` and `npm start`. Both development and production builds copy the matching PDF.js worker into public automatically.

On Vercel import the repository root as a Next.js project with main as the production branch. Use the default npm build command. No application secrets or database are required.

Sample itinerary photography from [Unsplash](https://images.unsplash.com/photo-1470770841072-f978cf4d019e).
