# Day View and Night View

## Build
- Keep the current `/` page visually unchanged as the default Day View.
- Reconstruct the referenced noir-and-gold Night View at `/v2`, preserving its tiled layout, typography, logo treatment, and interactions.
- Replace the Night View carousel with its single original logo image.
- Add a fixed glass-style switcher on both pages: Night View from `/`, Day View from `/v2`.

## Shared content
- Create `src/data/siteContent.ts` as the single source for homepage headings, paragraphs, labels, menu items, footer text, and image descriptions.
- Update both views to render this shared content while retaining independent layouts and styling.

## Technical details
- Scope Night View colors, fonts, texture, and tile styles to `/v2` so they cannot alter the Day View or other pages.
- Add route-specific metadata for `/v2` and retain the current metadata for `/`.
- Restore only the Night View logo assets needed by `/v2` from project history.
- Verify `/` and `/v2` on desktop and mobile, including navigation, menu reveals, and the view switcher.
