# 0003. One code base for web, iOS and Android: React Native with Expo

- **Status:** accepted, 2026-12-24
- **Criteria:** U3, U4, U5, M1, M2

## Context

The app has to be on the web, on iPhones and on Android phones, and one person maintains it. The web comes first,
because it is the only one of the three that costs nothing to publish ([0002](0002-no-costs-no-earnings.md)).

## Options

1. **A web app only.** The simplest. On a phone it stays a page: no store, and the phone's own controls are imitated.
2. **Flutter.** One code base, the same drawing everywhere. On the web, what it writes is
   [not what search engines need to index a page](https://docs.flutter.dev/platform-integration/web/faq): its own guide
   suggests something else for pages to read, and ours are lists of places to read.
3. **React Native without a framework.** One code base and the phone's real controls; navigation, builds and updates are
   put together by hand.
4. **React Native with Expo.** The same, with those pieces already together. React Native's own guide
   [recommends a framework such as Expo](https://reactnative.dev/docs/environment-setup) for a new app.

## Decision

Option 4: real HTML on the web, real controls on the phones, one language for the app and for the programs that read the
sources.

## Consequences

- Expo is free and open source. Its cloud services are optional, and are not used.
- Nothing is locked in: `npx expo prebuild` writes the native projects, and native code can be added.
- Three versions of Expo come out every year: the update is a job to plan, one at a time.
