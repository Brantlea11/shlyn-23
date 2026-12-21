# Shlyn’s Birthday — Layout E

A mobile-first birthday gift site: a hero birthday card, a swipeable carousel of four $25 gift cards, Bea’s note, and a rare bottom-right pixel-art Easter egg.

## Unlock

The site opens on a passcode screen. Card numbers and PINs are stored only as AES-256-GCM ciphertext in [`js/config.js`](js/config.js) (`encryptedCards`). The browser derives the key with PBKDF2-SHA256 and decrypts with the Web Crypto API after a correct passcode. A successful unlock is cached in `sessionStorage` for the current tab.

Do not commit plaintext gift card numbers, PINs, or the passcode.

## Edit the birthday letter

Open [`js/config.js`](js/config.js) and paste Bea’s personal message into `birthdayCard.letter`. The budget joke, signature, brand names, balance links, and usage notes live in the same file.

Save, refresh the page, and you are done. To rotate card secrets, re-encrypt the fields payload and replace `encryptedCards.salt`, `encryptedCards.iv`, and `encryptedCards.data`.

## Preview locally

```bash
python3 -m http.server 4173
```

Then open [http://127.0.0.1:4173](http://127.0.0.1:4173) on a phone-sized viewport (390×844 works well).

## What’s on the page

- Passcode screen with the party-hat dachshund
- Home: quilted **Happy Birthday Shlyn!** hero card and a swipeable $25 gift-card carousel
- Opened note with **Listen to note**, a letter placeholder, and the budget joke
- Revealed gift cards with compact **Copy** buttons, a balance link, and usage notes
- Footer dachshund and the AI shout-out
- Occasional bottom-right Doug Dimmadome pop-up
