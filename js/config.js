/* ============================================================
   EDIT YOUR GIFT DETAILS HERE
   Bea: change any value below, save, and refresh the page.
   The public URL and QR code stay the same.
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

  passcodeEnabled: false,                 // set to true to require the passcode
  passcode: "0101",

  cards: [
    {
      id: "ulta", brand: "Ulta Beauty", short: "ULTA", tone: "tone-ulta",
      amount: "$23.00",                   // manual balance — update by hand
      fields: [
        { label: "Card Number", value: "6006 4912 3456 7890", big: false },   // placeholder
        { label: "PIN",         value: "4821",               big: true }    // placeholder
      ],
      balanceUrl: "https://www.ulta.com/guestservices/gift-cards",
      balanceLinkText: "Check Balance on Ulta.com ↗",
      how: "<b>How to use it:</b> Enter the card number and PIN at checkout on ulta.com, or show these numbers at the register when you're shopping in store."
    },
    {
      id: "doordash", brand: "DoorDash", short: "DOORDASH", tone: "tone-doordash",
      amount: "$23.00",
      fields: [
        { label: "Gift Card PIN", value: "1234 5678 901", big: true }         // placeholder, 11 digits
      ],
      balanceUrl: "",                     // no public checker — leave blank to hide the button
      balanceLinkText: "",
      how: "<b>How to use it:</b> In the DoorDash app, redeem this PIN. Your credit will appear under Account → Payments."
    },
    {
      id: "chilis", brand: "Chili's", short: "CHILI'S", tone: "tone-chilis",
      amount: "$23.00",
      fields: [
        { label: "Gift Card Number", value: "6006 4912 3456 7890", big: false } // placeholder
      ],
      balanceUrl: "https://chilis.gift.solutions/balance",
      balanceLinkText: "Check Chili's Card Balance ↗",
      how: "<b>How to use it:</b> Show the card number to your server at the restaurant, or redeem it when ordering on chilis.com."
    },
    {
      id: "target", brand: "Target", short: "TARGET", tone: "tone-target",
      amount: "$23.00",
      fields: [
        { label: "Card Number",        value: "6006 4912 3456 789", big: false }, // placeholder, 15 digits
        { label: "Access Number (PIN)", value: "4821 9376",         big: true }   // placeholder
      ],
      balanceUrl: "https://www.target.com/giftcard/check-balance",
      balanceLinkText: "Check Target Card Balance ↗",
      how: "<b>How to use it:</b> Add the card to your Target account in the Target app or on target.com, then use it at checkout."
    }
  ]
};
