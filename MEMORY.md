# Money QR: current facts

## The name
Money QR since 27 Dec 2026 (his choice, with Money Vault as its pair; Salt QR before, so an older record says that), on the home screen, the
manifest and the tab. The repository, the Worker and the "Salt / QR" Access application keep their names. An icon already on a home screen
keeps its old name until it is removed and added again.

## What this is
The payment-QR consolidator on the phone: a Cloudflare Worker serving a static bundle built
from `data/accounts.json`. Two screens: the accounts list, and one account shown the way the
chosen rail pays it. On QR, a code drawn on the device as a one-sided coin; press and hold
saves it. On Transfer, the bank and the number; on JomPAY, the biller code and references;
each value copies on a tap. One edit surface, `/admin/`, behind Cloudflare Access, sets which
accounts show and their order.

## Visibility
The repository goes public again on his word of 29 Dec 2026, "Exactly as it is", for free Actions minutes; he makes the switch. It was public from
14 Oct 2026 and private from 27 Dec 2026. All it holds, `data/accounts.json` and the history included, may be copied for good. So no key, password
or detail of anybody else is ever written in it, it carries no copy of his standing rules, and another person's pull request is read on GitHub and never
checked out, built or run in a session that holds the Cloudflare credential. Before it first went public
every account was set under maintenance in KV `state` (14 of 14, read back live); the accounts stay suspended until he lifts them in `/admin/`.

## Accounts
15 since 17 Nov 2026: `atlas` (ATLAS by Bank Muamalat, Savings Account-i, DuitNow id 564167)
added on QR and Transfer, baked `maintenance: true`. KV `state` predates it, so the baked flag
holds until his next `/admin/` save writes it in. Its mark is traced from the orange wordmark
paths of the official `atlasmuamalat.com.my/.../logo.svg`, rendered to a PNG first.

## Bundle fields (CLAUDE.md rule 4)
15 fields ship: `key`, `name`, `brand`, `payload`, `acct`, `maintenance`, `bank`, `holder`,
`bankMark`, `holderMark`, `tag`, `ring`, `biller`, `ref1`, `note` (20 Nov 2026: one line a payer
reads on the Transfer view, carried to Salt Counter by its paysync).

## Design tokens source (CLAUDE.md rule 7)
Ambient since 17 Nov 2026 (salt-ds until then): the repository `ambient-ds`, its `src/tokens.css` and `ambient.css`,
pulled whole and locked by `tools/designsync.mjs` (Ambient's `consumer/designsync.mjs`). Where the
checkout does not stand beside this one, set `AMBIENT_DS`. The version and commit pulled are in `tools/ambient.lock.json`
(0.8.0 on 29 Dec 2026, 3.0.0 here: calmer light and lighter type; `.sky` and the saved image's sky are drawn by hand from `--amb-lit-*` and `--amb-mesh-1`, so a new recipe is carried into `app.css`, `skyNow()` and `qr-art.js` with it; 0.7.95: 0.7.93 brought `--amb-h`, the height a person sees; nothing here reads `--amb-under`, 0px since 0.7.95; 0.7.91, the admin's Save strip in the cards' colour; 0.7.90 draws this app's icon; since 0.7.88 Flare's accent is an orchid, no longer a hot pink). The
suite counts every accent the app draws, each with its ground, and a focus ring that can fall on the sky is the first ink. The public page uses Ambient's shell, split panes, codeframe and plate; the admin
uses the app's own controls. Carried: `ambient.css` and `hour.js`; not yet `ambient.js`, `icons.svg`.
The mood clock is Ambient's `hour.js` (since 0.7.52, replacing this app's `mood.js`): `<html>` carries
`data-mood="lagoon" data-amb-hour`, and hour.js sets `data-amb-now` and `data-amb-turn` there, driving
the blend generated in the tokens: Dusk to Lagoon 05:00 to 06:00, Lagoon to Flare 16:00 to 17:00, Flare
to Dusk 19:00 to 20:00, phone time, stepped each minute. At rest every colour is the mood's own except
the dock's glasses (capsule, dock, perch, lens: Ambient holds their alpha through a turn), which this app never draws; the suite asserts both. `.sky` is the `.amb-mesh` recipe at
opacity .6. The written theme-color and the manifest are Slate's dark base #2c2d39; on the public
page hour.js sets theme-color to the hour's base.

## Access
`/admin` sits in the shared "Salt / QR" Access application (also covers salt-command), aud
`14a921e2...`, read from the API 14 Oct 2026. If `/admin/` says "Sign in through Cloudflare
Access" while signed in, compare `ACCESS_AUD` with that app's aud first, then that the
signed-in address is `OWNER_EMAIL`: since 05 Nov 2026 `identity()` refuses any other, as
salt-command's `/all` does.

## Cross-repo coordination (Salt Counter)
Since 06 Nov 2026 Salt Counter never links here: salt-command's `stmt/paycodes.js` reads `/data.js` (the
`self.QR_CODES` anchor) and `/state.json` through the binding `QRCMD`, `stmt/paycrc.js` is generated
from `tools/store.js`, and `payHref` and `PAY_SITE` are gone from salt-command. `linkOf` stays for this
app's own payer links.

## Tooling
Versions: `package.json` (wrangler, `@napi-rs/canvas`); `compatibility_date` in `wrangler.jsonc`.

## Testing
`test/verify.mjs`: the assertion count is printed by `npm test`; no network; decodes about a thousand renders per run; section 7 runs the shipped `app.js` against a stub page (timers and idle callbacks driven by hand).
`test/responsive.cjs`: the browser sweep of the built `public/`, state and admin writes mocked. GitHub does not run it and Playwright is
not a dependency here: a cloud session has it (Chromium, so `ENGINES=Chromium`), a fresh clone does not.

## Finance vault plan (artifact)
The nine-stage plan (Access on Salt QR, payer links, design on Ambient, encrypted vault, statements, salt-command link, analysis) is the private artifact https://claude.ai/artifact/Y4gP3YSf7bwLBjLxhWFKgq, drawn on Ambient since 14 Nov 2026; version 6 (15 Nov 2026) is on Ambient 0.7.1 (`origin/main` `cce619a`), its decisions using 0.7.1's decision part (a `role="status"` line, a record view when no database exists or a write is refused with `invalid_argument`).
- Source: `docs/plan-finance-vault.body.html` (an Ambient DocPlan body plus the page's own decisions script, which cannot contain a `<`). All three plan files are in `.git/info/exclude`, from when this repo was public.
- Build, from `docs/`: `node <ambient-ds>/scripts/build-page.mjs plan-finance-vault.body.html plan-finance-vault.html "Salt QR Vault Plan" --artifact`, then publish to the same URL; omit `capabilities`, so the db rule carries forward. Build against published Ambient: when `ambient-ds` is ahead of `origin/main`, use `git archive origin/main scripts src` in the scratchpad. Test the script with a stub `window.claude.use("db")` in Playwright (throwaway).
- Older versions: `docs/superseded/plan-finance-vault_v1.0_2026-11-12.html` (Afif Studio) and `_v2.0_2026-11-15.html`. Two orphaned Studio files, `components/bundle.css` and `bundle.js`, are still published on the artifact; removing them needs a read of each first.
- His answers to the seven decisions are rows in the artifact's database (collection `decisions`, docs `d1` to `d7`: `label`, `pick`, `question`, `at`). Read them with ArtifactData `list` before any stage: the rows, not the page text, are current. As read 14 Nov 2026, unchanged since 12 Nov: (1) private repo; (2) the vault in its own Worker; (3) full card number readable on any unlocked device; (4) CVV and PIN stored under the laptop key; (5) workers.dev names for life; (6) sign-in lasts 30 days on QR and 24 hours on the vault; (7) Claude reads decrypted data only on his yes, each session.
