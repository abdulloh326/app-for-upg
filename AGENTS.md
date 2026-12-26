# UPG

- The app is the Expo phone app in `expo/`; there is no web app or backend. Why: the owner asked for an iPhone and Android app.
- Every screen renders from the shared data in `expo/lib/catalog.ts`; shop rules live in pure modules (`pricing.ts`, `builder.ts`, `query.ts`) covered by `expo/lib/shop.test.ts` (`bun test` in `expo/`). Why: rules stay testable without React Native.
- App state and its on-device persistence go through `expo/lib/store.ts` only. Why: one place decides what is saved.
- All visible text comes from `expo/lib/i18n.ts` keys in Uzbek, Russian and English; prices are stored in USD and shown through `money()`. Why: language and currency switch everywhere at once.
- Product pictures are one image per category in `expo/assets/products/`, drawn by `ProductArt`. Why: one art direction, small app size.
