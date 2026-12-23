# Shlyn’s Birthday — Layout E

A mobile-first birthday gift site: an editorial **Happy Birthday Shlyn!** title header and a swipeable carousel of four $25 gift cards.

## Unlock

The site opens on a passcode screen. Card numbers and PINs are stored only as AES-256-GCM ciphertext in [`js/config.js`](js/config.js) (`encryptedCards`). The browser derives the key with PBKDF2-SHA256 and decrypts with the Web Crypto API after a correct passcode. A successful unlock is cached in `sessionStorage` for the current tab.

Do not commit plaintext gift card numbers, PINs, or the passcode.

## Edit gift details

Open [`js/config.js`](js/config.js) to update brand names, balance links, and usage notes. Save, refresh the page, and you are done. To rotate card secrets, re-encrypt the fields payload and replace `encryptedCards.salt`, `encryptedCards.iv`, and `encryptedCards.data`.

## Preview locally

```bash
python3 -m http.server 4173
```

Then open [http://127.0.0.1:4173](http://127.0.0.1:4173) on a phone-sized viewport (390×844 works well).

## What’s on the page

- Passcode screen with the party-hat dachshund
- Home: editorial **Happy Birthday Shlyn!** title header and a swipeable $25 gift-card carousel
- Revealed gift cards with compact **Copy** buttons, a balance link, and usage notes
- Footer dachshund and the AI shout-out
