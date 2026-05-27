# terra-loyalty-widget

External JS widget loader for the **TERRA** Shopify loyalty program.

This repo serves a single file — **`terra-widget.js`** — over the jsDelivr CDN. When loaded
on a Shopify page, it injects the TERRA membership widget (sign in / join, dual‑currency
**Terra Points** + **Terra Wealth**, spend‑based tier progress, a data‑driven rewards catalog,
and the redemption flow) into a target element.

It contains **no secrets** — only the public backend URL and shop domain. The widget talks to
the TERRA backend and uses a per‑user bearer token stored in the browser's `localStorage`.

## Usage (Shopify → Custom Liquid section)

```html
<div id="terra-widget"></div>
<script src="https://cdn.jsdelivr.net/gh/jacky20011004/terra-loyalty-widget@main/terra-widget.js" defer></script>
```

(Falls back to mounting on `#terra-member` if `#terra-widget` is absent.)

## Updating

Push changes to `main`. jsDelivr caches the `@main` ref for up to ~12 hours; to force a refresh:

```
https://purge.jsdelivr.net/gh/jacky20011004/terra-loyalty-widget@main/terra-widget.js
```

For predictable releases you can later pin to a tag instead of `@main`.
