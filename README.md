# Folio

Side-by-side PDF editing with the Next.js App Router. Open a PDF, drag a white text box over the edited page, type, and download a copy. Use the top handle to move a box and its lower right corner to resize it.

PDF.js renders locally in the browser. pdf-lib embeds replacement text as image overlays. Covered content is recoverable. Do not use Folio to redact sensitive information. Edits are held in memory until you download or reload.

## Development

Use Node.js 24 and npm. Run `npm ci` followed by `npm run dev`. Open http://localhost:3000.

## Production

Run `npm run build` and `npm start`. Both development and production builds copy the matching PDF.js worker into public automatically.

On Vercel import the repository root as a Next.js project with main as the production branch. Use the default npm build command. No application secrets or database are required.

Sample itinerary photography from [Unsplash](https://images.unsplash.com/photo-1470770841072-f978cf4d019e).
