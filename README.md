# JobBoard Portal setup

The site is static, so password sign-in and saved applications use Supabase. The browser only uses the public anon/publishable key; database row-level security ensures each account can access only its own applications.

This deployment is connected to the Supabase project configured in `supabase-client.js`, and its `public.applications` table is set up. The steps below are for recreating the backend or connecting a different Supabase project.

## 1. Create the Supabase project

1. Sign in at [supabase.com](https://supabase.com) and create a project.
2. In the project dashboard, open **SQL Editor**, create a query, paste all of `supabase-setup.sql`, and run it. This creates the applications table and its access policies.
3. Open **Project Settings → API** (or **Connect**) and copy the **Project URL** and the **anon/public** key. Never use or publish a `service_role` or secret key.
4. Open `supabase-client.js` and set `SUPABASE_URL` and `SUPABASE_ANON_KEY` to those values.

The anon key is designed to be visible in a website. The row-level security policies in the SQL file are essential; do not disable them.

## 2. Configure email confirmation

In Supabase, open **Authentication → URL Configuration**:

1. Set **Site URL** to `https://dazzling-pudding-43e6de.netlify.app`.
2. Add `https://dazzling-pudding-43e6de.netlify.app/index.html` to **Redirect URLs**.
3. Keep email confirmation enabled if you want users to verify their email. A new user must click the link sent to their email before signing in.

The sign-up form saves the user's name and phone number as auth metadata. Sign-in uses the email address and password.

## 3. Test locally and deploy

1. Serve the folder through a local web server (for example, in VS Code use the Live Server extension). Do not open the HTML files as `file://` URLs; browser modules and authentication require a web origin.
2. Open `login.html`, create an account, confirm the email if prompted, then sign in.
3. Apply for a job and open **My Applications** to verify the application is saved.
4. Commit and push the changes to the GitHub branch connected to Netlify. Netlify will build and publish the static files automatically.
5. Test sign-up and sign-in on the deployed HTTPS site. Supabase sessions and applications are tied to the configured project.

If you use a different Netlify site URL, use that URL instead in Supabase's Site URL and Redirect URLs.

## Troubleshooting: applications table not found

If the site reports `PGRST205` or says `public.applications` cannot be found:

1. Make sure the Supabase dashboard project URL has the same project reference as the URL in `supabase-client.js`.
2. In that project's SQL Editor, run `select to_regclass('public.applications');`. The result should be `public.applications`.
3. If the result is `null`, run `supabase-setup.sql` in that project. If the table exists but the API still reports `PGRST205`, run `notify pgrst, 'reload schema';` in the SQL Editor.
