# Supabase backend setup

This repo now has a Supabase schema foundation for authenticated admin access, products, orders, and store settings. The browser uses only the project URL and publishable key. Never add a Supabase secret/service-role key to `VITE_*` variables or frontend code.

## 1. Create and configure a project

Create a Supabase project, then copy its Project URL and publishable key into an ignored local `.env.local` file based on `.env.example`:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

Restart Vite after changing environment variables.

## 2. Apply the database migration

Use the Supabase CLI linked to your project and apply the versioned migrations:

```sh
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
```

The migration enables row-level security on every application table. Public users can read active products and the explicitly public settings keys. Customers can read their own profile and orders. Only profiles with the `admin` or `staff` role can manage admin data.

## 3. Create the first administrator

Create the administrator account in Supabase Dashboard → Authentication → Users. Then run this SQL in the project SQL editor, replacing the email with that exact account email:

```sql
update public.profiles
set role = 'admin'
where email = 'owner@example.com';
```

The signup trigger creates the matching `profiles` row. Admin access is checked against that database role on every sign-in; the frontend cannot grant itself a role.

## Current scope

The Supabase client and secured admin sign-in are connected. The schema is ready for catalog, order, and store-settings data. Existing back-office screens still contain browser-persisted demonstration records; those records have not been migrated to the database and must not be treated as live commerce data. The next implementation step is connecting each admin module and storefront read path to these tables, then importing the merchant's real catalog.
