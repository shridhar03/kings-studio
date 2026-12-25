# Kings Studio website

Open `index.html` in Chrome, Edge, Firefox or Safari. There is nothing to install or build.
To put it online, upload everything in this folder (except the reference video) to any web host.

## Where to change things
| What | File |
|---|---|
| Email, address, social links, WhatsApp, drop date, delivery prices, promo codes | `js/config.js` |
| Looks, pieces, prices, reviews | `js/data.js` |
| Collections (Baggy, Casual, Traditional, Beach, Summer, Kids) and the "Fresh this season" cards | `js/data.js`, `KS_COLLECTIONS` and `KS_PICKS` |
| Motions and transitions | `js/motion.js` and `css/motion.css` |
| Policy and size guide text | `js/app.js`, search for `const HELP` |
| Colours | top of `css/style.css` |
| Photos | `assets/looks`, `assets/pieces`, `assets/collections`, `assets/gallery`; keep the same file names |
| Hero video | `assets/hero/hero.mp4` and its first frame `hero.jpg` |

## Before you launch
The store runs in preview mode. Do these, then set `demo: false` in `js/config.js`:
1. Replace the sample products, prices, reviews and policies with your own.
2. Fill in your email, address and social links.
3. Receive orders: add your WhatsApp number (`whatsapp`), or a form or API address (`formEndpoint`).
   Until then, orders and early access emails are saved only in the shopper's own browser.
4. Connect a payment gateway (Razorpay, PhonePe, Cashfree...). No money is collected today.
   A live store must also re-check prices on a server, because prices here are calculated in the browser.
5. Swap the AI-generated models and garments for photos of your real stock.

Sample promo code: `KINGS5`. Fonts: Anek (Ek Type) and Spline Sans Mono, both under the Open Font License.
