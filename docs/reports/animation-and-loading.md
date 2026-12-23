# Animation and loading-state inventory

Motion, Framer Motion and Animate UI are not installed. Adding them would change the lockfile, which needs owner approval. Interaction uses existing CSS, Lucide icons and the Radix/shadcn pieces already in the repo.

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
