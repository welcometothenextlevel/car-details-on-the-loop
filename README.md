# Details on the Loop — car detailing, Ada, OK

Static one-page site for Car details on the loop (411 NW JA Richardson Loop, Ada, OK 74820).
Live: https://welcometothenextlevel.github.io/car-details-on-the-loop/

Hand-written HTML/CSS/JS, no build step. All paths are relative so it works under the
GitHub Pages sub-path and on a custom domain.

- `index.html` — page, SEO meta, LocalBusiness (AutoWash) JSON-LD
- `css/site.css`, `js/site.js`
- `img/` — client photos converted to WebP (640 and 1280 wide)

The quote form has no backend: it builds a text message to (580) 320-6500
(email/copy fallback on desktop).

## Open items (search the HTML for `TODO`)
- `[HOURS]` — opening hours unknown; also add `openingHoursSpecification` to the JSON-LD
- Monthly package ($220 for two full details) comes from a 17 Nov 2026 Facebook post: confirm it's still offered
- `noindex` is on while this is a pitch on github.io; remove it and update canonical/og:url on the real domain
