# Animation and loading-state inventory

Motion 15.0.3 is installed for the homepage intro with owner approval. Other surfaces continue to use the existing components and CSS.

## Homepage intro (WEB-02)

A first direct visit to `/` opens a native dialog while the server-rendered homepage loads underneath. The intro follows the [rolling trail by @kedhareswer](https://preview.21st.dev/@kedhareswer/components/rolling-trail-logo-preloader) and the [greetings and curtain by @info-mdshakeeb](https://mcp.21st.dev/@info-mdshakeeb/components/preloader). The flight path follows the supplied Americco artwork. The logo and favicon used elsewhere are unchanged.

| Time | What the visitor sees |
| --- | --- |
| 0–0.75 s | Teal and gold trail, masked reveal of the lossless artwork on white |
| 0.75–1.01 s | White fades to deep teal |
| 0.96–2.16 s | Hello, नमस्ते, שלום, 你好 and Habari appear individually with language and direction set |
| 2.16–2.76 s | “Welcome to Americco Holidays” in Newsreader |
| 2.76–3.30 s | The curved curtain lifts. The first cover photo then gets its full 3.5 seconds |

CSS starts the reveal and greeting sequence before hydration. `motion/mini` uses the same timeline for the welcome and exit. The native Skip intro button and Escape work without the React bundle. An artwork error dismisses the intro, a stalled image gets one second, and a four-second deadline releases the homepage if the animation fails.

The `americco.intro` sessionStorage key records the first visit per tab. Repeat visits, internal navigation, direct fragment links, reduced motion and unavailable storage skip the artwork request. With JavaScript off the dialog stays closed. To review the intro, visit the homepage directly in a fresh tab with motion enabled. Subsequent page loads use the existing skeletons.

## Motion

| Surface | Behaviour |
| --- | --- |
| Continent and branch cards | Quiet shadow on hover. No scale or lift, matching DESIGN. Arrow nudge only when `prefers-reduced-motion: no-preference` |
| Interest cards | Accent border and text on hover. No full teal fill |
| Place cards with photos | Existing name colour change. No image scale |
| Skeletons | Quiet `#dce6e7` blocks with a left-to-right shine while a page is loading. Reduced motion turns the shine off |
| Reduced motion | Hover transforms are not applied |

Named React primitives such as `PageTransition` were not added. Content remains visible if JavaScript fails because pages are server-rendered.

## Loading and empty states

| Surface | State |
| --- | --- |
| `/destinations` | Directory skeleton in the destinations route group |
| `/holidays` | Directory skeleton in the holidays route group |
| `/our-offices` | Five-card skeleton in the offices route group |
| Destination, holiday and office directories | Empty catalogue vs no-match vs unavailable are distinct |
| Any internal page switch | Client overlay with the detail skeleton. Dedicated detail-route `loading.tsx` files stay removed so missing pages still return HTTP 404 |
| Country, city, attraction, holiday and office detail pages | Unavailable retry. Dedicated `loading.tsx` files were removed because they made missing pages return HTTP 200 |
| `/no-such-page` | Not-found page |
| `error.tsx` | Retry and homepage links |

Directory layouts own the header and footer so loading does not duplicate menus.
