# Money QR

Your payment codes, on your phone, drawn on the device and working with the radio off.

Two screens. Your accounts, and one code. Nothing else is on the page and nothing else is in
the bundle.

---

## Putting it on the phone

1. Open the address in **Safari** on iPhone, or **Chrome** on Android.
2. iPhone: Share, then **Add to Home Screen**. Android: menu, then **Install app**.

After the first visit it works with no signal. The codes are drawn on the device, so nothing is
fetched when you open it.

## Using it

**The app opens on your accounts**, one row each and none featured, named as a banking app's list
names them, each with its own coin or badge. **QR**, **Transfer** and **JomPAY** at the top choose
the way to pay: which accounts are listed, and what one shows when you open it. An account under
maintenance sinks to the foot. The list scrolls if your phone is not tall enough to hold all of
them, and the row cut off at the bottom edge is how you know there is more. Tap one and its code,
or its details, fill the screen. **Accounts** at the top left goes back, and so does your phone's
own back gesture; whichever account you came from is scrolled back into view for you.

| | |
|---|---|
| **Save the code to your photos** | **Tap it**, or press and hold, the same way you would keep any picture on a phone. The caption under the coin says **Tap to save** so you never have to guess. The coin dips as it goes. The picture is the screen as you see it: the coin on the sky of the hour, with no controls and no caption. On iPhone the share sheet offers Save Image; elsewhere it downloads. |
| Next or previous | Swipe left and right across the code. A swipe never counts as a tap, so changing code cannot save one by accident. |
| **The account number** | Choose **Transfer** and open the account: the bank and the number are on screen, each copying on a tap, the number as digits only, ready to paste into a banking app. It shows there alone, **never on the coin** or in the picture you save, and an account under maintenance shows neither. |
| Under maintenance | An account set under maintenance shows **Under maintenance** and no code at all. Flip it in `/admin/`; the phone follows within seconds. |
| Keyboard | Left and right arrows step through, `Enter` or `S` does whatever a tap would, `C` copies the account number, `Esc` goes back. |
| One account, every time | The address ends in the account's key, so `.../#maybank` opens straight onto it. Point the home-screen icon there and the app skips the list. |
| A payer's link | The address can go on to name the way, the amount and a reference: `.../#maybank/transfer/70.00/k7m2-p9qr` opens Maybank on Transfer with **RM 70.00** and the reference under the number, each copying on a tap; under a coin the caption then reads **Tap the code to save, a value to copy**. The Counter's pay sheet writes these. A part that is not a real rail, a figure or a short reference is left out, never shown. |

There is no plain-code button any more. The renderer drops to an ordinary black-and-white
code BY ITSELF when the coin would be too small to scan, which is a safety net rather than a
preference, and on a phone it never triggers.

**The motion is part of the answer, not decoration.** Each account's badge in the list is the
same coin, drawn small, so tapping one **zooms that exact coin up** to fill the screen, and going
back shrinks it into its place in the list. It is one object moving, not a dot being swapped for
a picture. One curve and one duration run the whole thing, so the coin, the screen behind it and
the title all settle at the same moment.

The list deals itself out the first time you open the app, and not again, so coming back to it
feels like returning to something that was already there. Stepping between accounts sends the
coin out the way your thumb went and brings the next in from the far side. Saving dips the coin
and throws a ring off it. If your phone is set to reduce motion, none of it plays and everything
still works, instantly.

## Changing the list of codes

Two different jobs since 8 Sep 2026.

**Hiding an account or arranging the tiles** is done on the site: tap `Sign in` under the last account,
pass Cloudflare Access, drag and switch, Save. No deploy.

**Adding or removing an account** is an edit to `data/accounts.json` in this repo (the
laptop master is retired; the store lives here), then ship it:

```bash
npm run deploy
```

That rebuilds the bundle from the store, runs the suite, and ships it. Phones pick the change up
on their next open. A code or a number can never be changed from a page: the site's one write,
behind Cloudflare Access, hides and orders accounts and nothing else.

## What is public, and what that means

The site is public. Anyone who knows the address can open it and see your provider names and
your codes. That is a considered decision, not an oversight: a DuitNow code can only be used to
**send** you money, never to take any.

Two things follow, and the second is the one worth knowing:

- The page shows the provider name and the code, on **Transfer** the account number, and on
  **JomPAY** the biller code and the reference. All of them are in the page's source as well: they
  have to be, or a copy would have nothing to copy and the app would stop working with the radio
  off. So anyone with the address can read every one of them. Keeping the number off the coin is
  about who sees it while a code is being scanned, not about who can find it.
- **Your legal name is still not printed anywhere, and it cannot be.** The page names a receiver only
  for an account with no code, and only where one was typed in on purpose. One that matches you or
  any owner, by exact spelling **or by a squashed stem that survives slugging**, stops the build with
  a message saying why, and it is never filled in from your owner record.
- Your owner ids, your groups and the DuitNow member numbers are dropped at build time and never
  leave this repository. The build reads the bundle back and searches it for the names and the
  member numbers, and the suite does so again; the owner ids and the groups are held back by the
  closed list of fields alone. A member number still stands inside its own code.
- **The codes themselves still carry your name.** A DuitNow payload is an EMVCo string with the
  account-holder name as a mandatory field, and for some of them the account number is
  in there in the clear too (the build prints how many on every run). Anyone who scans a code sees those in their banking app before they
  pay, which is exactly what that field is for. No page design can change it, and this one does
  not pretend to. If that matters more than convenience, the answer is a private address rather
  than a different layout.

The site sets `X-Robots-Tag: noindex`, so it stays out of search engines. **The repository is
public by his word of 29 Dec 2026**, for free Actions minutes, and he was told first what that
gives away: his legal name, every account and the whole history, for good. GitHub is scraped and
archived, so making it private again takes nothing back.

## The coin, and why there is no Save button

The code is drawn as a struck coin in the provider's own colour, held in a gravitational lens:
the disc bends the light behind it into arcs that sweep around the rim and close, at one radius,
into a single complete ring. The provider's name runs around the rim, the field is tinted paper and
the eyes are rounded; the page behind takes its colour from the hour, never from the account. The
modules are liquid: a lone one is a circle, a run of them is a capsule, a block is a rounded slab.

**Every provider gets its own sky.** How many arcs, where they fall and how far they sweep all
come from a hash of the provider's key, so Maybank is always the same and never ShopeePay's, on
every device, for ever, with nothing stored anywhere to remember it. It matters more than it
sounds: Boost Bank and Boost are the same red to the byte, so colour alone could never tell you
which one you were looking at.

**The shape is the instruction.** The coin sits on the page as a physical thing: a contact
shadow beneath it, a lit rim along the top, and it presses in under a finger. There is no
button, because the gesture is the one your phone has already taught you for keeping any picture.
Press and hold, and the coin dips as it goes; a tap does the same, and a quiet line under the coin
says so.

**The coin has one side.** It used to turn over to a back carrying PayNet's DuitNow mark and
your account number struck into the metal. The number stands on **Transfer** now, as text that
copies on a tap, and the reverse had nothing left to do. PayNet's artwork went with it rather than
being left in the bundle unused: it is their trademark, its use is governed, and shipping a copy of
it that nothing draws is a liability with no upside.

It is decoration over an exact code, never a redrawing of one. Every module sits at its precise
grid position; only the shape, the colour and the frame change, and a decoder samples none of
those. The four-module quiet zone is why the code fills about 58 per cent of the coin's width
rather than more: the white disc has to enclose the code and its margin, corners included.

None of that is taken on trust. `npm test` draws every real code with the renderer that ships
and reads it back with a decoder, at every size and pixel ratio the app can produce, roughly a
thousand renders a run. It also measures the finder patterns out of the painted pixels, checks
the quiet zone is light on all four sides, and asserts that nothing outside the eyes is painted
against the matrix.

Two measured numbers govern it:

- **380 pixels** is the smallest the worst code will still read at, measured at the size the
  screen actually shows rather than the size it is drawn into, which is not the same thing and
  was quietly flattering the old number.
- **580 pixels** is the size below which the app stops drawing coins and shows the plain code
  instead, which reads down to 230. On a phone the coin is two to three times that, so you will
  not meet the threshold in normal use.

## Running it locally

```bash
npm install
npm run dev        # http://localhost:8788
npm test
```

For the optional responsive browser checks, install Playwright and its Chromium, Firefox and
WebKit browsers separately, make Playwright available to Node, then run `npm run build` and
`npm run test:responsive`. The checks use a local server with mocked state and admin writes.

`CLAUDE.md` carries the load-bearing rules. `docs/NOTES.md` is the longer account (why the error
correction is M rather than H, why module edges are snapped to whole pixels), and `docs/DETAIL.md`
holds the measured numbers.
