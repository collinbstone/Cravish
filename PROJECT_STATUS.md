# Crāvish — Project Status & Handoff Notes

*Last updated: July 17, 2026*

## What this is

**Crāvish** is a mobile app (works on iPhone, Android, and web) for pregnancy
cravings. You tell it what you're craving (or what sounds gross right now),
and it suggests real dishes. You swipe through them Tinder-style — right for
"yum," left for "nope" — then pick from your likes and either get a recipe to
cook it, find nearby restaurants, or jump into DoorDash/Uber Eats/Instacart
to order it.

The code lives in the `app/` folder (an Expo/React Native project). The
`docs/` folder holds the privacy policy and terms pages, hosted via GitHub
Pages at https://collinbstone.github.io/Cravish/privacy.html and
https://collinbstone.github.io/Cravish/terms.html.

## How to run it

```
cd app
npx pnpm@9 install        # first time only
npx expo start --web      # then open http://localhost:8081
```

The first page load takes a minute or two while it bundles. To check types
after changing code: `npx pnpm@9 run lint`.

## What's built and working (all verified in-browser)

**Accounts & data**
- Sign up / sign in with email + password (Supabase), or continue as guest
- "Forgot password?" email reset flow
- Delete account button (permanent, wipes cloud + device)
- Cloud sync: cravings, aversions, location, likes & history save to a
  private per-user database row and restore on any device you sign into.
  Guests keep everything on-device only.
- Google/Facebook sign-in buttons exist but need provider setup (see below)

**The core loop**
- Home: pick a vibe (Sweet, Salty, Comfort...), optionally type a search
  ("chicken" pulls real dishes from TheMealDB), or hit **🎲 Surprise me**
  for a zero-decision random pick
- Swipe deck with real food photos; your saved cravings shape what appears,
  and aversions filter things out
- After the deck: "Your yums" review screen — pick one dish
- Chosen dish → three paths: **Make it at home** (real recipe with photo,
  ingredients, steps + "get ingredients on Instacart"), **Find nearby spots**
  (map + directions), **Get it delivered** (DoorDash / Uber Eats / Instacart
  search links — ordering happens in their apps)

**The extras**
- **🤢 Emoji mode**: toggle on Home hides all food photos and shows gentle
  emojis instead — for nauseous days. Remembered until switched back.
- **Likes tab**: everything ever swiped right, tap to act on it, remove
  individually or "Start fresh"
- **Grocery tab**: snack list (pickles, peanut butter, flavored chips...)
  matched to saved cravings; multi-select and send each to Instacart
- **History tab**: what was chosen and whether it got eaten
- **Profile**: edit cravings/aversions (add buttons on top), location
  (GPS or ZIP), account controls, disclaimers

## Accounts & services in play

- **Supabase project**: `gydxzkjdidlgyjrohiac` (Collin's account at
  supabase.com). Keys are in `app/.env` (not in git). Full setup notes:
  `app/SUPABASE_SETUP.md`.
- **Test login**: `collinbstone+cravish2@gmail.com` / `TestCravish2026!`
  (safe to delete from Supabase → Authentication → Users anytime).
- **TheMealDB**: free recipe API, no account needed.
- Email confirmation is currently **off** for easy testing — turn back on
  before launch (Supabase → Authentication → Providers → Email).

## In progress: the "Cravish Changes" doc (July 2026)

A product doc introduced a branching onboarding flow, home-screen changes, and
a refreshed discovery PRD. Status:

- **Done:** new onboarding — name → are you pregnant? → due date (pregnancy
  only, with gestational-week tracking) → dietary preferences → nutrition
  goals → aversions (text-only, unlimited) → location → disclaimer. Home now
  greets by name. Profile shows an "About You" section.
- **Done:** home-screen changes — "aversion mode" replaces "emoji mode" and
  is now the default (photos hidden unless turned on); PICK YOUR VIBE moved
  above the meal categories and is a clean-line multi-select list capped at
  3; MEAL OPTIONS (High protein / Vegan / Vegetarian) appears once a vibe is
  picked. The suggestion engine merges and interleaves results across
  multiple vibes.
- **Done:** curated dish catalog foundation — `app/types/dishes.ts` (typed
  tag vocabulary for all six PRD categories), `app/data/dishes.ts` (81
  hand-tagged dishes), `app/services/dishCatalog.ts` (filter, rank, and
  relax-when-too-narrow search). Not wired into any screen yet.
- **Next up:** the discovery UI itself — progressive-disclosure filter chips,
  the Cook It / Order It split, and swapping the swipe deck over to the
  catalog.

### Needs a decision: the "pregnancy-friendly" tag

All 81 dishes currently carry `pregnancy-friendly`, because anything
questionable was left out of the catalog entirely. That makes the filter
useless (it matches everything) and asserts a safety claim on every dish.
`BRAND.md` also says never to use "pregnancy-safe" or "approved for
pregnancy" language. Options: (a) reserve the tag for dishes that are
*especially* good in pregnancy — iron/folate/protein-rich, nausea-friendly —
so it actually discriminates, or (b) drop the tag and rely on the catalog
being curated. Either way the user-facing label should avoid implying a
medical guarantee.

### Decisions made

1. Aversion mode is the default. `showFoodPhotos` defaults to `false`.
2. Data source: **curated dish dataset** + TheMealDB for breadth. Not
   Spoonacular/Edamam (cost, 1-hour cache limit, mandatory attribution, and
   neither can supply Pregnancy Friendly / Postpartum tags).
3. Non-pregnant flow gets the same dietary → goals → aversions questions,
   minus the due date.
4. `onboarding/cravings.tsx` deleted; cravings are asked on the home screen.

### Known limitation

MEAL OPTIONS are plumbed end-to-end but can only filter meaningfully on
search results right now (MealDB tags dishes as "Vegan"/"Vegetarian"). The
static suggestion lists carry no diet or nutrition tags, so "High protein"
is a no-op until the curated dataset lands. Filters also fall back to the
unfiltered deck rather than returning an empty screen.

### Vibe/filter limits (per the doc's request to flag these)

- Vibes capped at 3 (`MAX_VIBE_SELECTIONS`) — each vibe fans out its own
  recipe lookups.
- When the six-category filter set lands, cap total active filters around
  5–6 and keep the "we loosened X to find these" fallback, or most
  combinations will return nothing.

## To-do list (in rough priority order)

1. **Run the account-deletion SQL** — one paste in the Supabase SQL Editor,
   found in `app/SUPABASE_SETUP.md` section 3b. Until then the in-app
   "Delete account" button will show an error.
2. **Test on a real phone** — set up and documented in
   `TESTING_ON_PHONE.md` (Expo Go, no app store needed). The Android bundle
   is verified to compile. The swipe gesture and GPS still have only been
   exercised in a browser, so that's what the phone round is for.
3. **Google sign-in** — needs a (free) Google Cloud account; steps in
   `app/SUPABASE_SETUP.md` section 5. Facebook is section 6.
4. **Host the legal pages** — done, via GitHub Pages (see above). Worth a
   lawyer's review too.
5. **Dark mode** — deliberately deferred; it touches every screen, so it
   should be its own focused work session.
6. **App store prep** — EAS build, store listings, screenshots. **First,
   settle ownership:** `app.json` still has `"owner": "archetypically"`, EAS
   project `fdca2002-f13f-4517-b32d-7c52328ab954`, and package
   `engineer.evanlee.cravish` — all from a previous developer. There was an
   invite-only Play test under that account. Unless Collin has access to it,
   this needs a fresh Expo account, a new EAS project, and a new package name
   (Android package names are permanent once published). Deliberately left
   untouched for now since Expo Go doesn't care.
7. **Money (later)**: deep links are already centralized in
   `app/services/delivery.ts`. Plan: apply to the Instacart Developer
   Platform first (pays per order), then DoorDash/Uber affiliate programs
   on Impact.com (pay for new customers only). Do this after launch when
   there's usage to show.

## Good to know

- The web version of the swipe deck supports both drag-swiping (touch) and
  tapping the ♥ / ✕ buttons (mouse).
- If the dev server acts weird after code changes, restart it — a stale
  hot-reload once made buttons unresponsive until a fresh page load.
- The PRD (original feature spec) is `app/prd.json`; brand voice and colors
  are in `BRAND.md`.
