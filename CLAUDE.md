# Money QR

No en dashes in files, code and copy either. Mechanism and
measured numbers: `docs/DETAIL.md`.

## Hard rules

Numbers are fixed: `test/verify.mjs` cites rule 4; `docs/DETAIL.md` cites rule 7.

1. **`public/` is build output**, committed so the deployed bytes are the reviewed bytes. A hand
   edit there is overwritten by `npm run build`, and the suite fails meanwhile because the build
   id no longer hashes the files on disk. **The store is `data/accounts.json`, committed**; this
   repo is its only home. Adding or removing an account is an edit there, then `npm run
   deploy`.
2. **Never rewrite a `payload` string.** The trailing four characters are a CRC, so a tidied
   payload can still scan and pay somebody else. The build copies and checks; it never repairs.
   A payload is never typed into a page: `/admin/` cannot add an account.
3. **Payload validation is `tools/store.js`,** one copy, imported by build and suite, never
   reimplemented.
4. **The bundle's field list is fixed and closed** (current count and names: `MEMORY.md`).
   Owner, group and DuitNow member number stay in the repo, never shipped. Build and suite
   search `public/` for the names and the member numbers, and the suite asserts every account
   number IS there; the owner id and the group are held back by the closed list alone. A new field is
   added in `SHIP` in `tools/build.mjs` and nowhere else.
   - `acct` ships, by his decision: every account number is readable by anyone with the
     address. The build prints that disclosure on every run.
   - `holder` is the beneficiary, never the owner. The owner's name, by exact string or by
     twelve-character stem, kills the build; the sanctioned name is pinned to exactly once per
     entitled record in `data.js`. Keys are provider-named: a person-named key kills the build,
     and so does a `holder` on a code account.
5. **The name is inside the codes** (EMVCo tag 59; tag 26 carries the account id in the clear
   for some of them: the build prints how many on every run). Not this repo's to fix; the leak
   check strips payloads before searching.
6. **No dependency reaches the browser.** CSP `default-src 'none'`, `script-src 'self'`, no
   `unsafe-inline`: an inline script or a `style=` attribute is a blank page, and the build
   refuses it. Logos are `Path2D` data, never rasters; `img-src` refuses `data:`, asserted.
7. **The tokens in `src/app/app.css` are Ambient's**, generated from `ambient-ds`'s
   `src/tokens.css` (path: `MEMORY.md`) by `node tools/designsync.mjs --pull`, between the DESIGN
   markers, and locked in `tools/ambient.lock.json`; the build refuses to ship on drift from the
   lock. **The pull refuses anything but a clean `main` level with its origin.** Only the tokens
   are carried; the rest of `app.css` is this app's own, reads `--amb-*` (never `--amb-l-*`,
   `--amb-d-*` or the mode switches) and names no colour. No face ships: the type is the device's.
   Dark only (`data-theme="dark"` on `<html>`); the mood follows the hour (Ambient's `hour.js`, carried, opted in by
   `data-amb-hour` on `<html>`; his word of 17 Nov 2026); the admin is Slate. **A design change he gives is made in ambient-ds
   first and reaches this app in the same piece of work, unasked** (his word of 18 Oct 2026, then
   of salt-ds): ambient-ds's `npm run propagate` runs the pull and build here; never type the
   change into `app.css`.

## The renderer, `src/app/qr-art.js`

Read the note at the top of the file first; `npm test` re-asserts every number.

- **Error correction M**; the printed card and the phone agree on it.
- **Below `safePhysicalPx` the plain code is drawn instead.** The suite downscales to the size
  the glass would show before decoding; decoding the backing store passes vacuously.
- No `Math.random`: the lens is seeded from the key. Nothing is painted over the light field;
  the canvas stays transparent outside the artwork, carries no `border-radius`, and the field
  is flat.
- **Encoding is cached in `plan()`. Never batch modules into one `Path2D`**, asserted.
- **Each live coin is drawn once in idle time and kept** (`faceOf`, `warm`; his decision of 19 Oct
  2026), keyed by account, payload, rail, size, pixel ratio, brand, name and whether the faces have
  loaded. At most `KEEP_MAX` (6) are held, about 3 MB each at a ratio of 3: the warm-up draws the
  first six in list order, a tap on another draws and keeps it, and the one shown longest ago is
  dropped (canvas shrunk to 0). A change of state empties the store; a suspended account is never drawn or kept; the
  saved image is `cardOf()`, never the kept coin.
- `paintFace` is the one place assembling the coin's options, with the `acct`-is-absent note.
- **Code-less accounts** draw `drawPlate()`, which never reads `acct` or draws the DuitNow
  mark, asserted on its body. Values wrap by rendered width, never shrink past legibility.
- An empty payload decodes to `""` and passes, so the suite walks `codes` and `plates`
  separately. `filter(Boolean)` on the payload list is load-bearing in `build.mjs`,
  `verify.mjs` and `live.mjs`. `shipped[0]` is not necessarily a code; tests use `codes[0]`.

## The number, the rails, maintenance

- **The coin never carries the number.** It is on screen on the **Transfer view only**. Each
  plate value is a button copying through the one `copyValue(value, label)`. Nothing hands the
  number to a renderer, asserted. A suspended account empties the plate and refuses to copy.
- **The rail is a mode, not only a filter.** Three rails, DuitNow QR, DuitNow Transfer and
  JomPAY, no "All". A rail is derived from the account, never stored. The chosen rail filters
  the list and decides what an opened account shows (`viewOf()`); it is kept in `localStorage`
  `pay:rail`, default QR. Code miniatures show on the QR rail only; any other rail strikes the
  badge.
- **A payer's link is `#<key>/<rail>/<amount>/<reference>`.** `linkOf()` checks each part and
  DROPS, never repairs, one that fails; the rail becomes the mode where the account is on it;
  the amount and reference show under the coin or plate, each copying, on that account only.
- **Salt Counter reads this app's bundle, never links to it** (his rule of 06 Nov 2026): its Worker
  fetches `/data.js` and `/state.json` through its service binding and draws the code, the number and
  the JomPAY details itself, so no customer ever sees this app. **Keep `data.js`'s shape**:
  `self.QR_CODES = <JSON array>;` then a newline and `self.QR_BUILD`, and the fields `key`, `payload`,
  `acct`, `bank`, `biller`, `ref1`; and `tools/store.js`'s `crc16` and `payloadError`, which
  salt-command's `tools/paycrcsync.mjs` copies by text into its `stmt/paycrc.js`. A change to either is
  both repos (current detail: `MEMORY.md`).
- **Every account carries a `bankMark`, and the build ships it for every account**; the suite
  fails a code account without one. `holderMark` stays plate-only. `bank` ships for every
  account and is what the row and the plate show.
- **Adding or replacing a logo:** artwork from the institution's official site, never redrawn
  from memory; `node tools/vectorise.mjs <image> <id> src/vendor/<id>-mark.js`;
  `"bankMark": "<id>"` on the record; rebuild.
- Steps and swipes walk `shownOrder`, the visible tiles in display order, never the build
  order. Chips filter by hiding, never rebuilding, so `tiles[i]` stays aligned with `CODES[i]`.
- **Suspended accounts draw no code at all:** no miniature; copy and save refused.
  `drawThumbs` runs on every state change and must CLEAR a suspended tile's miniature
  (`el.width = 8`), never skip it. State precedence: `/state.json` from KV (seconds, no
  deploy), then this phone's last read (`localStorage` `pay-state`), then the baked
  `maintenance` flag. A failed fetch, or an answer that is not a whole state (`{}` is not one),
  leaves the override untouched, so clearing the KV value resets no phone that has read one: only
  a save does. Only booleans on known keys, and only known keys in the order, are trusted.
- `/state.json` and `/api/` are `no-store`, `/admin/` and `/rev.json` `no-cache`, and the service
  worker bypasses all four. **An open page follows the build:** `followBuild()` reloads when `/rev.json`'s id is not
  `QR_BUILD`, three tries a build at most and a minute apart, each remembered first, so never a
  loop; where storage is refused it never reloads, and the page takes the new build on its next open.
  **State is re-read on open, on return to the front and every 15 s while the page shows** (his
  decision of 19 Oct 2026; never while hidden); `followBuild()` stays on open and return only, so a
  code on screen to a payer never reloads under them.

## The edit surface, `/admin/`

- **One value in KV, `state`:** `{maintenance: {key: bool}, order: [keys], at}`, written by
  `POST /api/state`, read by `/state.json`. The admin writes it COMPLETE: every account a
  boolean and every key in the order, so after the first save the baked flag is moot.
- **The gate is the token, not the header.** `identity()` in `src/worker.js` verifies the
  Access JWT and **fails closed**: `ACCESS_TEAM` or `ACCESS_AUD` empty in `wrangler.jsonc`
  makes every gated route 401. Neither is a secret; this Worker has none. `QR_STATE.put`
  appears exactly once, after the identity check, asserted. **A valid token opens only for
  `OWNER_EMAIL`** (exact, case and spaces aside; his yes of 05 Nov 2026): the Access application
  is shared with the Salt surfaces, so its policy is not this app's alone to keep.
- **A failed read is never an empty store** (27 Dec 2026): `/state.json` answers 503 when KV cannot be read, 500 `damaged`
  for a stored value that is not a state, and `{}` only for a namespace that holds nothing. The page keeps Save shut until a read
  has succeeded; on `damaged` it opens with every account hidden, since only a Save can repair it.
- The page reads `/state.json` and `/api/me` and writes `/api/state`, nothing else, asserted.
  Nothing deploys after a state change.

## Motion, zoom, layout

- Two motion tiers, `--dur`/`--ease` and `--dur-fast`/`--ease-fast`, read once by `cssMs()`.
  When motion is reported as not smooth, measure the easing tail (time to 95 per cent) before
  blaming frames.
- Both views are always laid out and cross-faded by opacity, never `display`. The hash is the
  only state.
- Nothing waits on `animationend` (reduced motion collapses `after()` to zero); one-shot
  classes remove themselves via `oneShot()`; `morph()` and `fly()` take rects measured while
  their view is visible; `goBack()` renders the list before measuring.
- Measuring in a hidden browser pane reads the harness, not the page: transitions freeze at
  time zero. Finish them first with `getAnimations().forEach(a => a.finish())`.
- Choose the account layout for the device and purpose, with no account featured (his word of
  17 Nov 2026); store order until `/admin/` sets one; suspended
  accounts sink at run time through `orderTiles()`, which moves rather than rebuilds.
  `classOf()` is the one place a tile's classes are built; `--thumb` and `THUMB` are one
  number, 56 px. No pill, no title above the coin, no Save button: press and hold saves, and
  `.tuck` plays.

## iPhone standard

Every rule that sets a screen's own padding adds the safe area back, as `env(safe-area-inset-*)`
or Ambient's `--amb-safe-*`, which read the same; `viewport-fit=cover` with
`black-translucent` makes the top inset mandatory; the Dynamic Island is centred, so pad the
strip, never move sideways; 44 px minimum from `--tap`; no field under 16 px; `dvh`, never
`vh`; the window's height is `--amb-h`; what is fixed to its foot
has `bottom: 0`, and nothing reads `--amb-under`, which is on its way out of Ambient.

## Files that carry a rule

Beyond `data/accounts.json`, `tools/store.js` and `public/` (rules 1 and 3):

| Path | Rule |
|---|---|
| `src/app/index.html` | Markup only, no inline script or style |
| `src/vendor/*-mark.js` | **Generated, do not edit.** Traced logos registering on `self.MARKS` |
| `test/vendor/jsqr.js` | The decoder, **test only, never shipped** |

The rest: `docs/DETAIL.md`.

## Working on it

```
npm run build     # data/accounts.json -> public/
npm test          # no network; current assertion count in MEMORY.md
npm run check     # both
npm run test:responsive   # 15 sizes in a browser (ENGINES=Chromium): before a push that changes a screen
npm run dev       # build, then wrangler dev
npm run deploy    # build, test, then wrangler deploy; the test is not optional
```

**The version.** Every screen shows one quiet number at the bottom right, `v2.0.0` on 24 Dec 2026 (his word of that day). It is
`package.json`'s and written nowhere else: the build puts it on both pages. Raise it in the commit that ships a change he can see,
`npm version minor --no-git-tag-version` for something new, `major` for a new look or a new way of working, `patch` for a repair;
never for a stamp, a docs change or an account.

Things that bite:

- `compatibility_date` must not exceed the installed runtime (current version and ceiling:
  `MEMORY.md`).
- **Edit with the Edit and Write tools, never a Bash heredoc.** It collapses one backslash, so
  `"\x00"` lands as a literal NUL and the file still parses; the suite sweeps every file for
  control bytes.
- The suite decodes a large number of renders per run (current figure: `MEMORY.md`). Do not
  trim the size sweep.
- `npm run deploy` in auto mode was refused by the classifier despite the standing yes (05 Nov 2026), so `.claude/settings.json` allows it (his yes of 27 Dec 2026). The rule matches that command exactly: run it alone, with no flag and no key typed before it (his cloud environment holds a placeholder `CLOUDFLARE_API_TOKEN`, which wrangler needs to start and the proxy replaces). The upload that comes before it from a cloud session is under Deploying. He has no computer (lost 17 Dec 2026) and works from a phone: never hand him a command or a script. If the deploy is refused, say so and stop. The design source is Ambient's: where its checkout does not stand beside this one, set `AMBIENT_DS` (`MEMORY.md`).
- Exporting codes as images: salt-command `engine/qr.mjs` stops at version 10 (AmBank is v11, fails); load `src/vendor/qrcode.js` through `vm` (its CJS export is empty). Files go to `backups/qr-codes/` (gitignored).
- The saved image uses `toDataURL`, not `toBlob`: iOS allows `navigator.share` only inside the
  gesture, and awaiting `toBlob` loses it silently. `cardOf()` is synchronous and cached,
  asserted.

## Deploying

The session that lands a change puts it live, from a cloud container: there is no laptop, and CI never deploys. A green suite
pushes, merges and deploys without an ask, the upload included, for a green `main` level with GitHub. His standing yes, in his words:
"yes, PRs merge when green always" (24 Dec 2026), "Merge when green always for all session" and "Auto merge, auto push auto deply"
(27 Dec 2026). It works only on his environment that holds
the Cloudflare key (`salt-command`), where a placeholder `CLOUDFLARE_API_TOKEN` lets wrangler start and the proxy puts the real key in,
and with the Cloudflare connector on. Without either, say so and stop.

1. `main` level with `origin/main`, the tree clean, its CI green; `npm ci`. Keep a copy of the live `/state.json`, and the live version's
   id (`npx wrangler deployments list`): `npx wrangler rollback <id>` is the way back. The live commit is the one that brought in the id
   at the live `/rev.json`: `git log --format=%h -S<id> -- public/rev.json | tail -1`.
2. Where `git diff --stat <live commit> HEAD -- public` names a file, hand the files over first: `docs/DETAIL.md`, "The upload from a
   cloud session". Wrangler's own upload is refused there, and nothing goes live when it is.
3. `npm run deploy`, alone, with five minutes to run in. It builds, tests, finds nothing to upload and does the rest. The build keeps
   the time in `rev.json` until the build itself changes, so nothing is owed to `main` afterwards.
4. `npm run live`: the live site against what is committed, headers, files and codes. Then `/state.json` as it was, and `/admin/`,
   signed out, still sent to Cloudflare Access. `X-Robots-Tag`, and the robots meta on the two pages, keep the address out of a search index.

## Deliberately not here

No Cloudflare Access on the public page: a DuitNow code can only receive money (the repo itself
is private: `MEMORY.md`, Visibility). No `_headers` file: the Worker sets every header. jsQR is not
shipped (130 KB); the runtime safety net is the plain-code fallback.

Read @MEMORY.md beside this file (current facts) before the first action.
