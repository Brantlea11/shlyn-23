/* ============================================================
   EDIT YOUR GIFT DETAILS HERE
   Bea: change any value below, save, and refresh the page.
   The public URL and QR code stay the same.

   Gift card numbers and PINs are stored only as AES-256-GCM
   ciphertext in encryptedCards. Unlock happens in the browser
   with the passcode; never put plaintext card secrets here.
   ============================================================ */
window.GIFT_CONFIG = {
  recipientName: "Shlyn",                 // Ashlyn "Shlyn" Freeman
  eyebrow: "Worth Every Screw",
  greetLine: "Happy Birthday,",
  fromLine: "From Bea",
  footerText: "Happy 23rd, Shlyn",         // shown under the dachshund on every view
  frontCardCue: "Tap to open",             // small line under "Shlyn" on the front birthday card

  // ---- Birthday card / personal note (tap the front "23rd Birthday" card to open) ----
  birthdayCard: {
    pill: "23rd Birthday Card",
    salutation: "Dear Shlyn,",
    message: "[Your personal birthday message goes here — easy to edit anytime in this config block.]",
    signOff: "Love,",
    signature: "Bea"
  },

  passcodeEnabled: true,

  // AES-256-GCM payload of each card's fields. Key is PBKDF2-SHA256
  // from the unlock passcode (200000 iterations, 16-byte salt, 12-byte IV).
  encryptedCards: {
    salt: "dO9J+1BBX+IhuZiBl0i9Yg==",
    iv: "BxhWgtCFEfBNwj8d",
    data: "WElg1iKTY/9Ew79ezwm5kELp4h2rrVv3raL/Jcv8hnFEeHDWzszRk+HHX18Kv6+5IL8NZLKvBSG8RfDzBEOPON9eVeKXsIb8zkdoA1nz6NubQ6a3qxP1CL28kZ1pn8J3oQ8z5EuJ+GCtpsGaX/Vhq2rmsfPyjO4nzJm6EQNqTfoLFHba930AfAd/JWoYhr2icVCcS8RJibV8FUaAt0qop4ostJbpz3OBD7beleOe3NhvUYLmUKQDsziUzIv5b7RnGZz4OxynjGadYxFQnjlO99Gd8oEjr0icItx6hSXL/tpFO+4oHr14KhoeGxbBxfoCcVFrXXnYzIMNq0ZDjjYj9yBsIe57Ndfh0yg9js3avCMVN91Ign3CLazP8OnpP+XcgBbjRy+oYHG5V3VLtnP8xrjhycjlT2T5SIsjZuzZ9uKp/Non1eh5NtE8VH6K85GVXgFGekwAt6FmHwYhQ7AUtMhsyt30U78NssfKiYZbdFEVvRTbJYd8SnUFuBnrcLnVuWX36sHLxZHHHn9d8CYNMwWnONmm6KoqWJno6/sCwqgUOHuOisbJyOpK2+CaxmU9tC4fCdf6gpzsXoPn0et+jVFCahanuBi1sBrw79Upue+p6K+ss4J09q71sMIhMAuhmkc=",
    iterations: 200000
  },

  cards: [
    {
      id: "ulta", brand: "Ulta Beauty", short: "ULTA", tone: "tone-ulta",
      amount: "$25.00",                   // manual balance — update by hand
      fields: [],
      balanceUrl: "https://www.ulta.com/guestservices/gift-cards",
      balanceLinkText: "Check Balance on Ulta.com ↗",
      how: "<b>How to use it:</b> Enter the card number and PIN at checkout on ulta.com, or show these numbers at the register when you're shopping in store."
    },
    {
      id: "doordash", brand: "DoorDash", short: "DOORDASH", tone: "tone-doordash",
      amount: "$25.00",
      fields: [],
      balanceUrl: "",                     // no public checker — leave blank to hide the button
      balanceLinkText: "",
      how: "<b>How to use it:</b> In the DoorDash app, redeem this PIN. Your credit will appear under Account → Payments."
    },
    {
      id: "chilis", brand: "Chili's", short: "CHILI'S", tone: "tone-chilis",
      amount: "$25.00",
      fields: [],
      balanceUrl: "https://chilis.gift.solutions/balance",
      balanceLinkText: "Check Chili's Card Balance ↗",
      how: "<b>How to use it:</b> Show the card number to your server at the restaurant, or redeem it when ordering on chilis.com."
    },
    {
      id: "target", brand: "Target", short: "TARGET", tone: "tone-target",
      amount: "$25.00",
      fields: [],
      balanceUrl: "https://www.target.com/giftcard/check-balance",
      balanceLinkText: "Check Target Card Balance ↗",
      how: "<b>How to use it:</b> Add the card to your Target account in the Target app or on target.com, then use it at checkout."
    }
  ]
};
