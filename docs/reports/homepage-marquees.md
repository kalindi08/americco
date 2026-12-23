# Homepage promotional marquees

**Date:** 23 December 2026  
**Status:** Built locally, awaiting owner review. Not committed, pushed or deployed.

Two 48 px strips sit between the homepage booking panel and Featured destinations. The approved hero, search panel and Featured destinations stack are unchanged.

## Placement and behaviour

```text
Hero / booking search
Live offers   (right to left; hidden when no campaign is active)
Discover Israel   (left to right, slower)
Featured destinations
```

Live offers stay unpublished until an editor supplies a verified campaign. The row is omitted when the list is empty. Draft, future and expired campaigns stay hidden. Offers never invent a discount, price or availability.

For local review on 23 December 2026, the owner asked for temporary items so the row could be seen. `offers.ts` now holds six labelled preview items: Maldives, Indonesia, Japan, United Arab Emirates, Singapore and Vietnam. Each dialog uses the existing country photograph and credit, says it is a local preview item, and lists no price, discount or availability. These placeholders are not verified campaigns.

Discover Israel lists Jerusalem, Tel Aviv, Haifa, Eilat, Nazareth and the Dead Sea. A click opens a Radix dialog with the place photograph, credit, sourced notes, current UK FCDO advice checked on 23 December 2026, package details only when the catalogue returns them, and an Explore destination or View packages action. No package is published for Israel, so the action is Explore destination, linking to `/destinations/israel`.

## Motion and accessibility

The owner asked for two React Bits references only: Logo Loop for both strips, and Fade Content for the dialog body. Scroll Velocity, Magic UI Marquee and Aceternity Infinite Moving Cards are unused.

`@react-bits/LogoLoop-TS-CSS` is vendored in `apps/web/components/LogoLoop.tsx`. The stock engine writes inline transforms, which the nonce-only `style-src` policy rejects, so motion paints through an adopted stylesheet. Live offers moves right to left. Discover Israel moves left to right more slowly. Both loops pause on hover, keyboard focus and an explicit Pause control. Reduced motion stops the loop, hides the Pause control and lets the row scroll sideways.

`apps/web/components/FadeContent.tsx` is the dialog fade. Stock Fade Content needs GSAP and an inline visibility style, which would change the lockfile and break CSP. The vendored wrapper fades the banner on mount with CSS. `package.json` and the lockfile are unchanged.

## Photography

Photographs are bundled WebP files at 1280×854, shown with the existing local `Photo` component. `next/image` optimisation is not used, matching the rest of the storefront. Owner review of each file is still pending.

| Place     | Creator        | Licence      | Source                                                                                       |
| --------- | -------------- | ------------ | -------------------------------------------------------------------------------------------- |
| Jerusalem | Pudelek        | CC BY-SA 4.0 | [Commons page 89476402](https://commons.wikimedia.org/wiki/Special:Redirect/page/89476402)   |
| Tel Aviv  | ענת פרנק גורלי | CC BY 2.5    | [Commons page 143804129](https://commons.wikimedia.org/wiki/Special:Redirect/page/143804129) |
| Haifa     | Benjamin007    | CC BY-SA 3.0 | [Commons page 35503171](https://commons.wikimedia.org/wiki/Special:Redirect/page/35503171)   |
| Eilat     | Chris Yunker   | CC BY-SA 2.0 | [Commons page 34719694](https://commons.wikimedia.org/wiki/Special:Redirect/page/34719694)   |
| Nazareth  | Dan Lundberg   | CC BY-SA 2.0 | [Commons page 35424145](https://commons.wikimedia.org/wiki/Special:Redirect/page/35424145)   |
| Dead Sea  | Boaz Dolev     | CC BY 2.5    | [Commons page 33362598](https://commons.wikimedia.org/wiki/Special:Redirect/page/33362598)   |

The fetch record is `docs/reports/israel-photo-fetch.json`.

## Configuration

Campaign fields live in `apps/web/features/home/offers.ts`: publication status, start, expiry, destination, photograph, description and an internal CTA path. There is no offers API or admin editor yet. CMS-02 remains the later place for staff publishing.

## Verification

Local Compose preview on port 3100 after rebuild:

- Lint, typecheck and 100 unit tests passed for the original marquee build. After the preview items, lint, typecheck and 101 unit tests passed.
- After the React Bits pass, marquee Playwright checks passed 12/12 at 375, 768, 1024, 1440 and 1920 px, including the visible Live offers row, dialog open and focus restore, the 375 px action, reduced motion, hover pause and keyboard pause.
- Homepage Playwright checks, including Review trip after Edit trip, passed on the original marquee build.
- Browser review saw both `.logoloop` tracks with no inline styles, Live offers moving right to left, Discover Israel moving left to right, Pause, hover pause, reduced-motion stop, the Maldives and Jerusalem dialogs with Fade Content, loaded photographs, credits, Explore destination and focus restore. Featured destinations stayed in place.

Not verified: verified campaign content; screen readers; a physical phone.
