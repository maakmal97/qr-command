# Money QR: how the rules are built

`CLAUDE.md` carries the rules; this file carries the mechanism and the measured numbers behind
them, moved out on 16 Sep 2026 under the root token test. Read on demand. `docs/NOTES.md`
stays the verbatim reasoning of 6 Sep 2026 and is not edited.

## The renderer, `src/app/qr-art.js`

Every number here is re-asserted by `npm test`.

- **Error correction M**: the worst code read down to 370 px at M against 880 at H.
- **`safePhysicalPx` is 580 physical px**: measured floor 380 with the lens, 440 without, plus
  half again.
- Module edges snap to whole device pixels. The eyes depart from the matrix only at their
  outer diagonal corners; the 1:1:3:1:1 finder ratio is measured from painted pixels; the
  pupil is a rounded square at 1.68.
- **The lens**: disc at `lensScale` 0.78; arcs, ring and stars come from
  `randOf(seedOf(key))`; both faces share one diameter. The rim glow is clipped out of the light
  field; the shadow is `filter: drop-shadow` from alpha; a gradient field cost 1,244 KB against
  45 KB flat; `draw()` reports `meta.grid` from the options it actually used.
- `drawCard` renders 1,200 by 1,800 px for the gallery, the screen as it looks (his word of 18 Dec
  2026): the sky the page shows that minute (`skyNow()` in `app.js` reads Ambient's tokens; the
  card is drawn again once the sky moves), the coin at 83 per cent of the width under the page's
  two drop shadows, the sky's foot just above the coin's middle as on a phone, and no caption.
  The suite decodes every card and one halved to 700 px, matches its sky to Chromium's paint of
  `.sky` at nine places, and proves each check red by mutation.
- **Timings**: 4.8 ms to encode against 2 ms to draw, so encoding is cached in `plan()` (a coin
  went 6.8 to 1.59 ms). One `Path2D` for all modules cost 25.8 ms against 1.84 ms for individual
  fills.
- **`drawPlate()`**: a paper face in the code coin's field and ink (luminance asserted), rows
  BANK and RECEIVER, marks traced by `tools/vectorise.mjs` in place of names (owner, 26 Aug
  2026), width-matched, flat, even-odd. `ring` strikes the band in a second colour (JPMorgan
  brown `#5B2F12` measured from the artwork, Wise green ring); the rim and face use separate
  palettes, asserted from pixels. The suite passes `Path2D` into the renderer scope, and proves
  a mark painted by diffing with and without. Since 15 Sep 2026 it paints only the suite's
  renders, never the list.

## The rails, the plate and the badge

- **One face since 25 Aug 2026**: `drawBack`, `drawMark`, the flip and PayNet's artwork are
  removed completely, asserted as complete.
- **`fillPlate()`** writes a plate into `#plate` from the record: BANK, TYPE where a `tag` tells
  two accounts apart, ACCOUNT (spaced in fours) and RECEIVER when `holder` is set on Transfer;
  BILLER CODE, REF-1 and REF-2 `-` on JomPAY. The toast names the label. Since 26 Dec 2026 a
  plate stands at the top of its view with its words under it, and every value that copies wears a
  copy mark (`button.prow::before`/`::after`); bank and receiver copy too. `copyValue()` drops
  the spacing of a number and keeps a name's.
- **A rail is derived**: `qr` = payload, `transfer` = bank and number, `jompay` = biller code
  and Ref-1. An account reached by hash that is not on the chosen rail shows the first rail it
  is on. `body[data-view]` switches the coin and the plate; only a coin flies, a plate fades in.
  `setRail()` redraws.
- **A payer's link** (24 Sep 2026): `linkOf()` reads `#<key>/<rail>/<amount>/<reference>`;
  `route()` makes a named rail the mode where the account is on it, and `fillDue()` writes AMOUNT
  (`RM 70.00`, copying `70.00`) and REFERENCE into `#due` under the coin or the plate, through the
  plate's own `fillRows()`, on the linked account only and never on a suspended one. Changing to
  another rail keeps the validated amount and reference if that account supports it; otherwise
  it clears the selection.
- **The badge** (`drawBadge()`, struck by `drawThumbs()` on any rail but QR): the brand disc
  carrying the institution's traced `bankMark` through `QRArt.drawMark` where one exists, else
  initials derived from `name` (`initialsOf()`: up to three words' initials, or the first two
  letters of one word). The code-less account wears it too since 15 Sep 2026. Its ink is
  `badgeInk()`: light (`#f2f4f5`) wherever light clears `MARK_LIGHT_MIN` (2:1) against the disc,
  else slate; since 17 Nov 2026, when the bar fell from 3:1 so ATLAS and Setel reverse out in
  white as their own artwork does, only Maybank's yellow takes the dark mark.
- **Marks**: the build blanked `bankMark` on code accounts until 15 Sep 2026, so the live badges
  showed initials while the marks sat loaded. Each is traced from the logo on the institution's
  own website on the owner's instruction. The tracer keeps one ink: a two-colour logo is
  flattened to black on white first, as Setel's and Instapay's were; Maybank's is the corporate
  tiger-and-wordmark SVG from maybank.com, whose yellow ground was dropped, reached through the
  browser pane because the site's bot protection refuses curl. Both Touch 'n Go accounts share
  `tng`.
- **`bank`** is the institution's name as the DuitNow list has it (the member code the store
  keeps as `mid`; Touch 'n Go and Touch 'n Go Business share 890053). A row with a
  `tag` leads with its own `name`, the institution under it, and its badge is turned about, the
  brand on light, so the two rows differ at a glance (26 Dec 2026). The chip row wraps and `overflow-x:auto` is asserted absent.

## Suspended accounts, and following the build

- A suspended account's canvases are cleared to 8x8, `prerender()` is null, and there is no
  miniature. `drawThumbs` once only skipped, and GX Bank showed a readable code on a suspended
  tile (3 Sep 2026).
- `localStorage` `pay-state` is restored before the first frame and is what an offline phone
  reads; the baked `maintenance` flag matters only on a first-ever open.
- `followBuild()` (owner, 15 Sep 2026) reads `/rev.json` on load and on every return to the
  front; the id is remembered in `pay:reloaded` first. The service worker already
  `skipWaiting`s and claims, so the reload lands on the new bundle.

## The edit surface, `/admin/`

- `identity()` in `src/worker.js` verifies RS256 against
  `https://<team>.cloudflareaccess.com/cdn-cgi/access/certs`, with issuer, audience and expiry,
  from the `CF_Authorization` cookie or the `Cf-Access-Jwt-Assertion` header, on `/admin`,
  `/admin/*` and `/api/*`, then the email, which must be `OWNER_EMAIL` (trimmed, lower case;
  05 Nov 2026). The suite mints tokens with its own key pair and breaks them eight ways, then
  signs valid ones for another address, no address and a lookalike, each refused.
- **The Access application** is Self-hosted, domain the workers.dev host, path `admin`, policy
  Allow for the owner's address.
- `src/app/admin.html` ships as `public/admin/index.html`; `admin.js` is stamped, never
  precached. Rows stand on one card (26 Dec 2026), drag by the handle or move with the
  arrow keys, each with one switch (`role="switch"`, `Hidden` under the name while off); one Save,
  a bar at the foot on the list's own edges, under the page's words from 960 px. The public page's
  `Sign in` is a quiet link to `/admin/` under the last row (`#door`, kept there by `orderTiles()`).
- **Retired with the laptop master (8 Sep 2026):** `maintenance.py`, `push_kv`,
  `deploy_runner.py`, the laptop's design sync (not today's `tools/designsync.mjs`),
  `QR_MASTER`. Nothing deploys after a state change.

## The upload from a cloud session

Wrangler sends each new file of `public/` with a one-off pass, and a cloud session's proxy writes the account's own key over it: five
tries, `401 Unauthorized` on `workers/assets/upload`, nothing live (seen on 27 Dec 2026 with 2.2.1). The Cloudflare connector keeps the pass, so it takes
the files instead, and wrangler then finds nothing left to send.

1. `npm i --no-save @noble/hashes`, then `node tools/cloudpack.mjs <the live commit> <a file in the scratch folder>`: every file of
   `public/` under wrangler's own hash, and the changed ones in base64. Wrangler carries its BLAKE3 inside itself and lends it to nobody.
2. `npx wrangler r2 object put qr-vault/deploy-tmp-money-qr.json --file <that file> --remote`. Money QR has no bucket: this one is
   Money Vault's, borrowed for a minute, and the object holds only the site's files: the admin page's markup is among them, and no data of his that the site does not serve.
3. In the connector's `execute`, this, which must answer `done: true`. Each hash is the part's name and its file name, with the file's own
   type. `missing` means the commit given in step 1 was not the live one.

```js
async () => {
  let d = await cloudflare.request({ method: "GET", path: `/accounts/${accountId}/r2/buckets/qr-vault/objects/deploy-tmp-money-qr.json` });
  if (d instanceof Uint8Array) d = new TextDecoder().decode(d);
  if (typeof d === "string") d = JSON.parse(d);
  const s = await cloudflare.request({ method: "POST", path: `/accounts/${accountId}/workers/scripts/jb3zkzyqguu5/assets-upload-session`, body: { manifest: d.manifest } });
  const groups = s.result.buckets || [], asked = groups.flat(), missing = asked.filter((h) => !d.files[h]);
  if (missing.length) return { missing };
  let last = null;
  for (const g of groups) {
    const f = new FormData();
    for (const h of g) f.append(h, new Blob([d.files[h].b], { type: d.files[h].t }), h);
    last = await cloudflare.request({ method: "POST", path: `/accounts/${accountId}/workers/assets/upload`, query: { base64: true }, headers: { Authorization: `Bearer ${s.result.jwt}` }, body: f });
  }
  return { asked: asked.length, done: !asked.length || !!(last && last.result && last.result.jwt) };
}
```

4. `npx wrangler r2 object delete qr-vault/deploy-tmp-money-qr.json --remote`.

First walked on 27 Dec 2026 with 2.2.5: the connector was asked for the six changed files and took them, and a later session's deploy was asked
for none. For about two minutes after a deploy some of Cloudflare's edges still serve the page before it: read back again before calling it wrong.

## Motion and layout

- **The foot of the glass.** 2.2.6 stood the two views and the Save strip `--amb-under` above the foot. On the owner's Android phone
  (28 Dec 2026) `100dvh` counted a 56 px toolbar and the fixed box did not, so the list ended 56 px short with an empty band under it.
  Since 2.2.7 each reaches the foot. 2.2.7 also held the 56 px as padding inside it; 2.2.8 took that out, since a fixed box never
  counts the toolbar (Ambient 0.7.95, read in Chromium's source).

- Two tiers: `--dur`/`--ease` 300 ms `cubic-bezier(.22,.8,.36,1)` for screens, zoom and flip;
  `--dur-fast`/`--ease-fast` 140 ms `cubic-bezier(.22,1,.36,1)` for anything answering a
  finger. `cssMs()` reads them once; the press-and-hold threshold is not derived from them.
- `visibility` is delayed by the duration; `depth` counts our own entries; thumbnails are
  `decorative: true` exactly once and drawn together at startup.
- The light is Ambient's mesh (`.sky`, gradients, no filter), moved by the mood of the hour (17 Nov 2026); the coin transitions `transform`
  only with `will-change`; a step pre-renders offscreen.
- Equal 72 px rows show the institution, or a tagged account's own name over it; no account is featured. The list is
  centred at medium widths. From 960 px wide and 640 px high, with nothing open the
  list has the whole width, every account a card alike in the owner's order (26 Dec 2026), the code's
  column laid out unseen under it so the coin keeps its size; an account chosen gives Ambient's panes; shorter screens keep the single-screen flow. A landscape phone places
  the detail beside the code, while a very short portrait screen scrolls the detail.
  `orderTiles()` renumbers `--i`; `.accounts` adds the safe-area insets back with `calc()`;
  closing scrolls the tile into view with `block:"nearest"`; `.tiledot` is
  `border-radius:50%` until `.drawn`. Admin uses two columns from 960 px.
- `fit()` caps the code at 520 CSS px on higher-density displays, or the CSS size needed to
  reach the renderer's 580 physical px threshold at lower density. Smaller spaces still use the
  plain-code fallback. Six 520 px faces at 3x can hold roughly 56 MiB of canvas pixels, before
  other canvases; the cache remains bounded and is emptied on state changes.
- **Saving**: a dismissed share sheet rejects with `AbortError`, a cancel, not a failure; a
  swipe and a long press each swallow the click that follows, or one gesture saves twice. A
  FLIP element gets its starting transform before its first paint, or it flashes full size.

## The iPhone standard (28 Aug 2026)

Bare `env()` is zero on desktop and cannot be measured, so a probe forces 59 px and 34 px.
The laptop master's `edit.html` missed the standard and was fixed 2 Sep 2026.

## Files, beyond the ones `CLAUDE.md` names

| Path | What it is |
|---|---|
| `src/worker.js` | The Worker. Serves `public/` and sets every security header itself |
| `src/app/admin.html`, `admin.js` | The edit surface, shipped under `/admin/` |
| `src/app/ambient.css` | Ambient's components, carried whole and locked by `tools/designsync.mjs` |
| `src/app/app.css` | Ambient's tokens from the repository `ambient-ds`, generated and locked (`CLAUDE.md` rule 7; the Salt identity from salt-ds until 17 Nov 2026), the rest this app's own over `--amb-*`: dark only, the mood's base and Ambient's mesh for every account, gliding with the hour; surfaces with a hairline for tiles and the plate; caption caps for labels and the status line, mono for figures; ghosts everywhere and one accent pill (admin Save, Paid). No face ships: the device's own type. The page never takes its light from the account; the coin alone carries the brand |
| `src/app/app.js` | The app: rail, keyboard, swipe, hash, per-account tuning |
| `src/app/sw.js` | Service worker template; `__BUILD__` and `__SHELL__` stamped by the build |
| `src/vendor/qrcode.js` | The encoder, copied from the retired laptop master unchanged |
| `tools/vectorise.mjs` | Bitmap logo in, path data out; run by hand when a mark is added |
| `tools/icons.mjs` | The app's own icon set, a code's eye in white on a disc of Ambient's glass over Lagoon's mesh (owner's pick "Glass", 16 Dec 2026; the Salt coin before), written into `public/` by hand; the build does not touch the PNGs. Ambient draws it, from one recipe for every app (`scripts/app-icons.mjs` there, since 27 Dec 2026); this tool only asks for it. Home screen, manifest and tab all say "Money QR" (owner, 27 Dec 2026, with Money Vault as its pair; "Salt QR" from 16 Dec 2026, the tab "QR" from 24 Oct 2026, the app "QR Command" from 15 Sep 2026, "Pay" before) |
| `tools/build.mjs` | `data/accounts.json` in, `public/` out, with the leak check and the disclosure |
| `public/marks.js` | Every traced mark in one file |
| `test/verify.mjs` | The whole suite, no network, no browser |
| `test/responsive.cjs` | Optional Playwright checks of the built public and admin pages, using mocked state and save endpoints |
| `wrangler.jsonc` | Worker, assets, one KV namespace (`QR_STATE`, written only by `/api/state`), vars `ACCESS_TEAM` and `ACCESS_AUD`; no secrets |
