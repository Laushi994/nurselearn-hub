# NurseLearn Hub — student registration and login

This update adds Supabase email/password authentication to the existing static GitHub Pages website.

## Files
- `index.html` — website structure and registration/login forms
- `styles.css` — responsive styling
- `script.js` — Supabase Auth integration

## Security
The frontend contains only the Supabase project URL and the **publishable** key. Never add a Supabase secret key, service-role key, or database password to these files. Supabase Auth manages passwords; this website does not store passwords in a database or browser storage.

## Publish on GitHub Pages
Replace the existing three files at the root of the `nurselearn-hub` repository with these versions, then commit the changes. Keep `README.md` if you prefer; replacing it is optional.

## Supabase settings
In Authentication → URL Configuration:
- Site URL: `https://laushi994.github.io/nurselearn-hub/`
- Redirect URL: `https://laushi994.github.io/nurselearn-hub/**`

Email confirmation should remain enabled for real student accounts. After registration, students should open the confirmation email and follow its link before signing in. Supabase's default email service may have sending limits during testing.

## Current scope
This version supports account registration, email confirmation redirect, sign-in, persistent sessions, a basic signed-in student welcome screen and sign-out. It does not yet create a separate profile table or learning-progress database. Those will be added only after the authentication flow is tested.

## Educational safety
Clinical learning content is for education and must not replace qualified supervision, institutional instruction or local clinical protocols.
