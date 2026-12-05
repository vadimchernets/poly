/* Addresses that don't exist yet before launch. One place for the whole site.
 *
 * While the string is empty — no button, and instead there's whatever is written on the page
 * itself. The owner fills in the addresses HERE, once, and they appear right away on fifteen
 * pages (`site/README.md`, the "file → address" table). Nothing is ever sent anywhere: pages
 * only open the store or the checkout page in a new tab.
 *
 *   STORE_IOS       https://apps.apple.com/app/id…   (app page — for the homepage)
 *   STORE_ANDROID   https://play.google.com/store/apps/details?id=…
 *   REVIEW_IOS      https://apps.apple.com/app/id…?action=write-review
 *   REVIEW_ANDROID  https://play.google.com/store/apps/details?id=…
 *   PACK_URLS       Paddle checkout address for ONE pack, one per pack
 *
 * There is no "all packs at once" slot anymore (`CLUB_URL`, removed 26.09.2026 together with
 * the `/club` page): the pricing model is a one-time purchase, "not a subscription of any kind"
 * (the owner's payment-model note — one-time purchase and releases — "Agreed" section), and Apple has been promised
 * "no subscriptions" (`store/app-store/reviewer-note-EN.md`). If an "all packs in one
 * purchase" product shows up, it gets its own slot and its own wording from the owner.
 *
 * A pack can be ready while checkout for it isn't set up yet — those are different jobs done by
 * different hands. That's why each pack has its own slot: empty — `/issues` shows "Coming soon"
 * under it, while the pack itself and what's in it are still visible to the person either way.
 */
window.POLY = {
  // Homepage (`/`, `/<code>/`): "App Store" and "Google Play" buttons. Empty — no buttons, instead
  // one line: "The app is coming to the App Store and Google Play." This is the plain app page,
  // not "write a review" — so these slots are separate from REVIEW_*.
  // 20.11.2026 (owner via the A1 terminal: A1 and A2 are one app, A1 1.1.0 is approved in both stores): every iPhone
  // button of the site leads to Poly A1 in the App Store.
  STORE_IOS: 'https://apps.apple.com/app/id6831193418',
  STORE_ANDROID: 'https://play.google.com/store/apps/details?id=ai.polyhelper.a1',
  // Poly A2 test builds (owner 07.11.2026: four choices — Poly A1 and Poly A2, each on iPhone and Android).
  // Footer of every page and every button pair on /app/ (scripts/site-footer-stores.py). Empty — a dimmed
  // "Poly A2 · iPhone · soon" plaque that leads nowhere; fill only once the store has let testers in, then run
  // `python3 scripts/site-footer-stores.py`:
  //   STORE_A2_IOS      App Store page of Poly A2, after the store publishes it (owner via Poly A2, 07.11: store pages, not TestFlight)
  //   STORE_A2_ANDROID  https://play.google.com/store/apps/details?id=ai.polyhelper.a1   (after Google Play publishes it)
  // 13.11: iOS 0.1.0 did not launch (no ExpoSecureStore) and went off sale; 14.11 Apple approved 0.1.1, back on sale in all 175 territories.
  STORE_A2_IOS: 'https://apps.apple.com/app/id6831193418',
  A2_IOS_SOON: false,
  STORE_A2_ANDROID: '',
  // owner 11.11: instead of the Poly A1 TestFlight beta on iPhone - Poly A2 in the App Store (the site says just "Poly"). true = bring the beta panel back.
  A1_IOS_BETA: false,  // 13.11 owner (translated from Russian): "put the test beta back on the site for now" while Poly A2 iOS was off sale; 14.11 A2 back, beta off
  // `/review` (`polyhelper.ai/review`, the link the laptop text gives right after the AI made the
  // first file, owner 12.10.2026): an iPhone goes to REVIEW_IOS, an Android phone to REVIEW_ANDROID.
  // Empty — the page says only "Poly A1 is coming to the App Store and Google Play soon."
  // On store release, together with `STORES_LIVE = true` in the app (`src/stores.ts`):
  //   REVIEW_IOS      https://apps.apple.com/app/id6831193418?action=write-review
  //   REVIEW_ANDROID  https://play.google.com/store/apps/details?id=ai.polyhelper.a1
  // (`__tests__/wow.test.tsx` fails if these and `src/stores.ts` disagree.)
  REVIEW_IOS: '',
  REVIEW_ANDROID: 'https://play.google.com/store/apps/details?id=ai.polyhelper.a1',
  // `/pay/` — buying the year on the website (Z-140, 02.11.2026; workers/pay/README.md). All three filled →
  // the page shows the price and Paddle's checkout; any empty → only "opens soon". The client token and the
  // price id are public by design (Paddle.js needs them in the page); the secrets live only in the Worker.
  // PADDLE_ENV: '' for live, 'sandbox' for a test account (a test token starts with test_).
  PAY_API: 'https://pay.polyhelper.ai',
  PADDLE_CLIENT_TOKEN: '',
  PADDLE_PRICE_YEAR: '',
  PADDLE_ENV: '',
  PACK_URLS: {
    A2: '',
    A3: '',
    A4: '',
    A5: '',
  },
};
