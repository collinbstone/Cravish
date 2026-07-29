# Supabase Setup for Crāvish

The app runs in **guest-only mode** until you complete these steps. Everything
below uses Supabase's free tier.

## 1. Create the project (~3 minutes)

1. Go to [supabase.com](https://supabase.com) and sign up (GitHub login is easiest).
2. Click **New project**, pick any name (e.g. `cravish`), set a database
   password (save it somewhere), choose the region closest to your users.
3. Wait for the project to finish provisioning.

## 2. Get your API keys

1. In the project dashboard: **Settings → API**.
2. Copy the **Project URL** and the **anon public** key.
3. In this folder, copy `.env.example` to `.env` and paste them in:

```
EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
```

4. Restart the dev server (`pnpm start` / `pnpm web`). Email sign-up/sign-in
   now works.

## 3. Create the sync table

In the dashboard: **SQL Editor → New query**, paste and run:

```sql
create table public.user_data (
  user_id uuid primary key references auth.users (id) on delete cascade,
  profile jsonb,
  history jsonb,
  likes jsonb,
  updated_at timestamptz default now()
);

alter table public.user_data enable row level security;

create policy "Users manage their own data"
  on public.user_data
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

This gives every signed-in user a private row that only they can read or
write. The app syncs cravings, aversions, location, likes, and history to it
automatically.

## 3b. Account-deletion function (required for App Store)

The in-app "Delete account" button calls this function. **SQL Editor → New
query**, paste and run:

```sql
create or replace function public.delete_user()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = auth.uid();
$$;

revoke execute on function public.delete_user() from anon, public;
grant execute on function public.delete_user() to authenticated;
```

Only a signed-in user can call it, and it can only delete *their own*
account. Their `user_data` row is removed automatically by the cascade.

## 4. (Optional) Email confirmation

By default Supabase requires new users to confirm their email. For faster
testing you can turn this off: **Authentication → Providers → Email →
uncheck "Confirm email"**. Turn it back on before launch.

## 5. (Later) Google sign-in

1. Dashboard: **Authentication → Providers → Google → Enable**.
2. It shows you a **callback URL** — copy it.
3. Create OAuth credentials at
   [console.cloud.google.com](https://console.cloud.google.com) →
   APIs & Services → Credentials → Create credentials → OAuth client ID →
   Web application. Add the Supabase callback URL as an authorized redirect URI.
4. Paste the client ID and secret into the Supabase Google provider form.

## 6. (Later) Facebook sign-in

1. Dashboard: **Authentication → Providers → Facebook → Enable**, copy the
   callback URL.
2. Create an app at [developers.facebook.com](https://developers.facebook.com),
   add the **Facebook Login** product, and set the Supabase callback URL as a
   valid OAuth redirect URI.
3. Paste the app ID and secret into Supabase.

The Google/Facebook buttons in the app already work — they just need the
providers enabled here. Until then they return a friendly error.

## Notes

- `.env` is gitignored; never commit real keys. The anon key is safe to ship
  inside the app binary (that's its purpose) — data access is protected by
  row-level security, not by hiding the key.
- Native (iOS/Android) OAuth redirects use the app scheme `littlecravings`,
  which is already configured in `app.json`.
