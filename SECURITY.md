# Security policy

## Reporting a vulnerability

Please **don't open a public issue** for security problems.

Report them privately instead, using GitHub's **Report a vulnerability** button on this repository's **Security** tab. If that isn't available, message the maintainer (@alimanhal) privately.

Please include:
- what the problem is and where it is (file or URL),
- the steps to reproduce it,
- what an attacker could do with it.

We aim to reply within 7 days.

## Scope

The following are in scope:
- the website code in this repository,
- the Supabase rules in `supabase/schema.sql`, for example a way to read or change other people's bookings.

The following are out of scope:
- the Supabase anon key in `config.js`. It's meant to be public, and row-level security protects the data.
- third-party CDNs and services.
