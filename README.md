# Shlyn’s 23rd Birthday — Mini Purse Wallet

A mobile-first birthday gift site: four $25 gift cards in a blush wallet stack, plus a personal birthday card from Bea.

The approved Layout A v3 design is preserved. Gift details live in one file so the public URL and QR code never need to change.

## Unlock

The wallet opens on a passcode screen. Card numbers and PINs are stored only as AES-256-GCM ciphertext in [`js/config.js`](js/config.js) (`encryptedCards`). The browser derives the key with PBKDF2-SHA256 and decrypts with the Web Crypto API after a correct passcode. A successful unlock is cached in `sessionStorage` for the current tab.

Do not commit plaintext gift card numbers, PINs, or the passcode.

## Edit gift details

Open [`js/config.js`](js/config.js) and update:

- the birthday message, salutation, and signature
- manual balances
- brand names, balance links, and usage notes

Save, refresh the page, and you are done. To rotate card secrets, re-encrypt the fields payload and replace `encryptedCards.salt`, `encryptedCards.iv`, and `encryptedCards.data`.

## Preview locally

```bash
python3 -m http.server 4173
```

Then open [http://127.0.0.1:4173](http://127.0.0.1:4173) on a phone-sized viewport (390×844 works well).

## What’s on the page

- Passcode screen, then overview: **Worth Every Screw / Happy Birthday, Shlyn!** with the 4-card stack and tappable **23rd Birthday** card
- Revealed gift cards with one-tap **Copy**, manual balance, official balance link, and usage notes
- Full-height birthday note; tap the card or footer to return
- Dachshund footer: **Happy 23rd, Shlyn**
