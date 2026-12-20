# Shlyn’s 23rd Birthday — Mini Purse Wallet

A mobile-first birthday gift site: four $23 gift cards in a blush wallet stack, plus a personal birthday card from Bea.

The approved Layout A v3 design is preserved. Gift details live in one file so the public URL and QR code never need to change.

## Edit gift details

Open [`js/config.js`](js/config.js) and update:

- the birthday message, salutation, and signature
- each gift card number and PIN
- manual balances
- the optional passcode (`passcodeEnabled` is `false` by default)

Save, refresh the page, and you are done.

Placeholder card numbers are in the file until the real ones are ready.

## Preview locally

```bash
python3 -m http.server 4173
```

Then open [http://127.0.0.1:4173](http://127.0.0.1:4173) on a phone-sized viewport (390×844 works well).

## What’s on the page

- Overview: **Worth Every Screw / Happy Birthday, Shlyn!** with the 4-card stack and tappable **23rd Birthday** card
- Revealed gift cards with one-tap **Copy**, manual balance, official balance link, and usage notes
- Full-height birthday note; tap the card or footer to return
- Dachshund footer: **Happy 23rd, Shlyn**
