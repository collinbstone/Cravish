# Testing Crāvish on a phone

*For UX testing with Expo Go. No app store, no install approval, no build wait.*

Expo Go is a free app that runs Crāvish inside itself, like a container. That
means the app can be tested on a real phone without publishing anything to the
Play Store or the App Store.

The trade-off: **the app only works while the dev server is running on Collin's
computer.** It is not installed on the phone permanently. Close the server and
the app stops loading.

---

## Part 1 — Collin: start the server

Open a terminal, then:

```
cd "C:\Users\colli\OneDrive\Documents\pregnancy-app-main\pregnancy-app-main\app"
npx expo start --go
```

Leave that window open. A QR code prints in the terminal — that's what gets
scanned. The server address is:

```
exp://192.168.1.183:8081
```

**If the computer's IP changes** (new router, different network), the address
changes too. The terminal always prints the current one — trust that over this
document.

### If the phone can't connect

The computer is on wired Ethernet at `192.168.1.183`; phones need to be on the
same home Wi-Fi so they land in the same `192.168.1.x` range. If it still
won't connect, use tunnel mode instead — slower, but works across any network:

```
npx expo start --go --tunnel
```

---

## Part 2 — The tester: get it on your phone

1. Install **Expo Go** from the Google Play Store (Android) or the App Store
   (iPhone). It's free.
2. Scan the QR code from Collin's screen:
   - **Android:** open Expo Go → "Scan QR code"
   - **iPhone:** open the regular Camera app, point it at the code, tap the
     banner that appears
3. Crāvish loads. First launch takes 30–60 seconds while it downloads the app
   bundle; after that it's quick.

To reopen it later, just open Expo Go — Crāvish will be in the recent list.
(The server still has to be running.)

---

## What to expect

**Aversion mode is ON by default.** Food photos are hidden and replaced with
emojis. That is intentional, not a bug — it's for nauseous days. The toggle to
turn photos on is on the Home screen.

**Sign in with email and password, or tap "Continue as guest."** Guest mode
keeps everything on the phone only. There's a test account in
`PROJECT_STATUS.md` if you'd rather not make one.

### Known gaps — not worth reporting

These are already known and are limitations of test mode, not the app:

- **"Continue with Google" / "Continue with Facebook"** don't work. The
  providers aren't set up yet, and Expo Go can't handle their redirect anyway.
- **The password reset email** won't open back into the app. Use a password
  you'll remember, or guest mode.
- **"Delete account"** shows an error until a one-time database setup step is
  done.
- Live updates: when Collin changes code, the app reloads on your phone by
  itself. If it gets stuck, shake the phone → "Reload."

---

## What's genuinely useful to report

The whole point of this round is the stuff that only shows up on a real phone:

- **Swiping.** Does it feel right? Too sensitive, not sensitive enough? Is it
  obvious which direction means "yum" vs "nope"?
- **Thumb reach.** Anything you have to stretch or two-hand to tap?
- **Reading it.** Text too small, too low-contrast, buttons too close together?
- **The onboarding flow.** Name → pregnant? → due date → dietary → goals →
  aversions → location. Too long? Any question confusing or annoying?
- **Emoji mode.** Does hiding the photos actually help, or does it make the
  food hard to identify?
- **Location.** It asks for GPS permission. Does that feel reasonable at the
  moment it asks, or does it come out of nowhere?
- **Anything that made you stop and think.** Hesitation is the signal — where
  you paused is where the design failed.

Screenshots help a lot. Volume-down + power on most phones.
