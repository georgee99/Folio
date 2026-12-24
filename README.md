# Folio

Side-by-side PDF editing with the Next.js App Router. Open a PDF, drag a white text box over the edited page, type, and download a copy. Use the top handle to move a box and its lower right corner to resize it.

PDF.js renders locally in your browser. Both export options start with a fresh flattened PDF. Folio paints opaque fills and replacement text onto each page before embedding its pixels. The original text layer, metadata, attachments, links and interactive forms are not copied. Download PDF produces an image-only document. Download PDF with OCR loads a self-hosted English Tesseract.js worker on demand and adds an invisible text layer derived solely from the final pixels. Review recognised text for errors. The worker is terminated after export. Files may grow. Fully cover sensitive information with a margin and inspect the downloaded pages before sharing. Visible content can still be read by OCR. Previously downloaded files are unchanged.

## Development

Use Node.js 24 and npm. Run `npm ci` followed by `npm run dev`. Open http://localhost:3000.

## Production

Run `npm run build` and `npm start`. Both development and production builds copy the matching PDF.js worker into public automatically.

On Vercel import the repository root as a Next.js project with main as the production branch. Use the default npm build command. No database is required. Set the authentication variables below before deployment.

Sample itinerary photography from [Unsplash](https://images.unsplash.com/photo-1470770841072-f978cf4d019e).

## Google sign-in

Set AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET, AUTH_SECRET (at least 32 random bytes) and ALLOWED_EMAILS (comma-separated exact email addresses) in Production. Redeploy after changes. Only verified Google emails on the list can sign in. Sessions last 30 days and the server checks the list again when loading the editor. A previously opened tab can continue local editing until navigation or reload.

Register https://folio-steel-ten.vercel.app/api/auth/callback/google as the Google web client callback. If changing domains, update next.config.mjs and Google together. For development use .env.local with the same four keys and NEXTAUTH_URL=http://localhost:3000, and register the equivalent local callback. Never commit secrets.

The sample PDF and browser assets remain public. No user PDFs are sent to Google or the application server.

## Signatures

Choose Sign, then type a name and pick a handwriting style or draw on the pad. Add the signature to the current page, drag it into position and resize with the lower right handle. The signature is part of the flattened page image. This does not create a certificate-based digital signature. Signature data stays in browser memory during editing.
