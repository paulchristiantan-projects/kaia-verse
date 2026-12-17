# KAIA-Verse Security Notes

This document covers the security hardening applied to the site and the manual
steps required to activate it.

## What was hardened

1. **Firestore security rules (`firestore.rules`)** — the core fix.
   - Users can only read/write their own profile (`/users/{uid}`).
   - Anyone can read *approved* messages; users can read their own; only admins
     read pending/rejected ones.
   - New messages are forced to `status: 'pending'`, capped at 2000 chars, and
     must target a valid member.
   - Only admins can approve/reject messages or post announcements, and they
     cannot alter message content or authorship.
   - The public visit counter can only be incremented by 1 at a time.
   - Everything not explicitly allowed is denied.

2. **Server-verified admin access** — admin status now comes from an
   `/admins/{uid}` document instead of a hardcoded email list in the browser.
   The rules enforce the same check, so client tampering can't grant admin.

3. **Client hardening**
   - Message board queries now request only what the rules permit (no more
     downloading every user's pending messages to the browser).
   - Input sanitization + length limits on messages and usernames.
   - Password strength requirements (min 8 chars, 3+ character classes) with a
     live strength meter on signup.
   - Password changes require re-entering the current password
     (reauthentication) so a hijacked open session can't change credentials.
   - Auth errors are generic ("Incorrect email or password") to prevent
     account enumeration.

4. **HTTP security headers** for Firebase Hosting in `firebase.json`
   (HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy,
   Permissions-Policy).

## Required manual steps

These must be done in your Firebase project for the protections to take effect.

1. **Deploy the rules:**
   ```bash
   npm install -g firebase-tools   # if not installed
   firebase login
   firebase deploy --only firestore:rules,firestore:indexes
   ```

2. **Register your admin account(s).** For each admin, find their Auth UID in
   Firebase Console > Authentication, then create a document:
   - Collection: `admins`
   - Document ID: `<the user's UID>`
   - Fields: (any, e.g. `{ "email": "you@example.com" }`)

   Do this in the console only — the rules forbid creating admins from the app.

3. **Seed the visit counter (optional).** Create `stats/siteVisits` with
   `{ count: 0 }` so the first increment succeeds cleanly.

## Notes

- The Firebase web config in `.env.production` (API key, etc.) is **not secret** —
  Firebase web API keys are meant to be public. Your data is protected by the
  security rules above, which is why deploying them is essential.
- Consider enabling **App Check** in the Firebase console to block requests from
  outside your app, and turning on **email enumeration protection** under
  Authentication settings.
- Run `npm audit` periodically; dev-dependency advisories from `react-scripts`
  are common and mostly build-time only.
