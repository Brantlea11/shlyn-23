/* ============================================================
   EDIT YOUR GIFT DETAILS HERE
   Bea: change any value below, save, and refresh the page.
   The public URL and QR code stay the same.

   Gift card numbers and PINs are stored only as AES-256-GCM
   ciphertext in encryptedCards. Unlock happens in the browser
   with the passcode; never put plaintext card secrets here.
   ============================================================ */
window.GIFT_CONFIG = {
  recipientName: "Shlyn",
  fromLine: "From Bea",
  footerText: "Okay, we got a little carried away — AI is awesome.",

  /* ============================================================
     BEA: paste your personal birthday letter in the quotes below.
     This is the one easy-to-edit spot for the opened note.
     ============================================================ */
  birthdayCard: {
    letter: "[Bea's birthday letter goes here — coming soon!]",
    budgetJoke: "Debated putting $100 on red or black for you… went with 4 gift cards instead.",
    signature: "Bea"
  },

  passcodeEnabled: true,

  // AES-256-GCM payload of each card's fields. Key is PBKDF2-SHA256
  // from the unlock passcode (200000 iterations, 16-byte salt, 12-byte IV).
  encryptedCards: {
    salt: "S8sShJPn9l9r9AbODmI/RA==",
    iv: "G7rCaUqjNeD3Ybzb",
    data: "6LsKSfhna2zpRiyilnx7c8P6bAqmCeRbL0X7axM1LsN1pLdrCa+18Gd2tdl+b+qZK1dD/xs1XYFfN9jnLhrBW/S5buxpXEO9mtmi8GBIslLS0Nqb4yRwSFrszRP3C5CMyd9T1BOeQFQZj09guQr7jFgi0weAQ8I0FdTmNAmtY1ltPlo35yGNFFLcxB/WvVaQO7oiGtaBEsN9weeYRbhDbsnV9RTiizZwzqJLeS5E4HqErvMEvIkbTkDVqTXpw3lWEld0yODj2Nkal4Llm/Hz98cwtBSE28k5qqLMLufqUzgNbgsOFoeM5UdC84xJyGfThnVxMUdRdOv11D7jy05PzI7idweoHNizHS+FbczuB8D2RfMl4RRHCHuOW5xU+w2uuFmohrqJSTZhb+X8i13TzRBLSsPrUg27RNLFkBhOO1KSpWswjYGgy/22yCKQYdSm57PqGZXmqq5EkKrfwpu3FWA5b6hDso2afM8YF8ol2CJyNMQdC+GoTXVy2ABW+Ezrt3JH8qsJJ68r6tq1SV9nY2pwT14nBfokxIs9m/4MW8U5ENiHsW6XvYArw2Qe9Z5vVxyRuMxO4nN7AF1mjUyv99V8f3MLA5v35dZbzO4YAoTXAE7CzaNCBshDlSzrUtewTCo=",
    iterations: 200000
  },

  cards: [
    {
      id: "ulta", brand: "Ulta Beauty", short: "ULTA", tone: "tone-ulta",
      amount: "$25",
      fields: [],
      balanceUrl: "https://www.ulta.com/guestservices/gift-cards",
      balanceLinkText: "Check Balance on Ulta.com ↗",
      how: "<b>How to use it:</b> Enter the card number and PIN at checkout on ulta.com, or show these numbers at the register when you're shopping in store."
    },
    {
      id: "doordash", brand: "DoorDash", short: "DOORDASH", tone: "tone-doordash",
      amount: "$25",
      fields: [],
      balanceUrl: "",
      balanceLinkText: "",
      how: "<b>How to use it:</b> In the DoorDash app, redeem this PIN. Your credit will appear under Account → Payments."
    },
    {
      id: "chilis", brand: "Chili's", short: "CHILI'S", tone: "tone-chilis",
      amount: "$25",
      fields: [],
      balanceUrl: "https://chilis.gift.solutions/balance",
      balanceLinkText: "Check Chili's Card Balance ↗",
      how: "<b>How to use it:</b> Show the card number to your server at the restaurant, or redeem it when ordering on chilis.com."
    },
    {
      id: "target", brand: "Target", short: "TARGET", tone: "tone-target",
      amount: "$25",
      fields: [],
      balanceUrl: "https://www.target.com/giftcard/check-balance",
      balanceLinkText: "Check Target Card Balance ↗",
      how: "<b>How to use it:</b> Add the card to your Target account in the Target app or on target.com, then use it at checkout."
    }
  ]
};
