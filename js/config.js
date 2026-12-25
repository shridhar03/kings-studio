/* ============================================================
   KINGS STUDIO · SETTINGS
   Everything you are likely to change lives in this file.
   Prices and products are in js/data.js.
   ============================================================ */
window.KS_CONFIG = {
  // While true, the site labels sample content and tells shoppers that orders are not real.
  // Set to false only after you replace the details below and connect a payment gateway.
  demo: true,

  brand: "Kings Studio",
  dropLabel: "Drop 01",

  // PLACEHOLDER contact details: replace with your own.
  email: "hello@example.com",
  studioLabel: "India studio",
  address: "Add your studio address here. Appointments and styling help on request.",
  instagram: "",          // full link, e.g. "https://instagram.com/yourhandle"
  youtube: "",

  // Your WhatsApp number with country code, digits only, e.g. "919876543210".
  // When filled in, the order confirmation gets a button that sends you the order on WhatsApp.
  whatsapp: "",

  // Optional: a form service URL (Formspree, your own API...) that accepts a JSON POST.
  // Used for the early access list and for new orders. Leave empty to keep them on this device only.
  formEndpoint: "",

  // Next release, in Indian time. The countdown rolls to "Drop is live" when it passes.
  nextDrop: { label: "Drop 02", date: "2027-01-14T18:00:00+05:30" },

  setDiscount: 10,        // % off a complete 4-piece look
  promos: { KINGS5: 5 },  // code: % off
  shipping: [
    { id: "standard", name: "Standard delivery", note: "3 to 5 working days, all India", price: 0 },
    { id: "express",  name: "Express delivery",  note: "1 to 2 working days in metro cities", price: 149 }
  ]
};
