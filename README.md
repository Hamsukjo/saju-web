# saju-doctor-next-build

This project uses **original, local template pages only**.
Only first-party files in this repository are used for rendering.

## Structure

- `app/[[...slug]]/route.ts`: catch-all HTML renderer for the frontend
- `app/api/**`: internal API routes (Firebase-ready stubs)
- `lib/firebase/**`: Firebase admin/client helpers
- `public/favicon.svg`: local favicon
- `public/example-logo.svg`: local placeholder logo asset
- `public/fonts/BMDOHYEON_ttf.ttf`: local font file

## Run

1. Install Node.js 20+
2. Install dependencies
   - `npm install`
3. Start dev server
   - `npm run dev`
4. Open
   - `http://localhost:3000`

## Compliance Note

- Replace placeholder legal/business copy with finalized first-party content before launch.
