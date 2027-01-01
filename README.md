# Devutilitykits AuthFlow — Next.js Authentication Starter

A modern, responsive authentication starter built with Next.js App Router, Better Auth, PostgreSQL and Drizzle ORM. It includes email/password authentication, social sign-in configuration, email verification, password recovery, protected pages and role-based administration.

## Screenshots

Add your screenshots here, for example:

![Devutilitykits AUTHENTICATION STARTER](screenshots/Authentication-Starter.png)

## Features

- Email/password registration, login and logout
- OAuth provider configuration for Google, GitHub, Facebook, LinkedIn and X
- Email verification and password reset flows
- Database-backed sessions
- Server-protected dashboard and example protected API route
- Better Auth Admin plugin with `user`, `manager`, `admin` and `superadmin` roles
- Admin user directory with role assignment and account suspension/restoration
- Responsive authentication screens and dashboard UI
- PostgreSQL database with Drizzle ORM migrations
- Resend email integration

## Technology stack

- Next.js 16 App Router, React 19 and TypeScript
- Better Auth
- PostgreSQL and Drizzle ORM / Drizzle Kit
- Tailwind CSS 4
- Resend
- Lucide React

## Requirements

- Node.js 20.9 or newer (current Node.js LTS recommended)
- npm
- PostgreSQL 14 or newer
- Resend account and a verified sender domain for production email delivery

## 1. Install dependencies

Extract the project, open a terminal in the project root (the folder containing `package.json`) and run:

```bash
npm install
```

Do not use `--force` or `--legacy-peer-deps` to bypass dependency conflicts. The starter uses compatible Better Auth and Drizzle ORM versions.

## 2. Configure environment variables

Create `.env.local` from the example file.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env.local
```

**macOS / Linux:**

```bash
cp .env.example .env.local
```

Open `.env.local` and configure at least:

```env
BETTER_AUTH_SECRET="replace-with-a-long-random-secret-at-least-32-characters"
BETTER_AUTH_URL="http://localhost:3000"
DATABASE_URL="postgresql://postgres:password@localhost:5432/next_auth_starter"
```

Generate a secure secret, for example:

```bash
openssl rand -base64 32
```

Create the PostgreSQL database named `next_auth_starter` (or change `DATABASE_URL` to an existing database). The database user must have permission to create and modify tables.

> **Important — Drizzle CLI environment:** Next.js automatically reads `.env.local`, but Drizzle Kit is run separately. Before running Drizzle commands, make sure `DATABASE_URL` is available in that terminal's environment. The simplest approach is to create a local `.env` file containing the `DATABASE_URL` value as well, or set the variable in your terminal session as shown below. Do not commit `.env`, `.env.local` or real secrets.

**PowerShell:**

```powershell
$env:DATABASE_URL = "postgresql://postgres:password@localhost:5432/next_auth_starter"
```

**macOS / Linux:**

```bash
export DATABASE_URL="postgresql://postgres:password@localhost:5432/next_auth_starter"
```

Keep that terminal session open while running the database commands below.

## 3. Generate the Better Auth Drizzle schema

The starter's `src/lib/schema.ts` is a placeholder before generation. Better Auth needs Drizzle table definitions for its core models. Generate the schema from the project's actual Better Auth configuration:

```bash
npm run auth:generate
```

This script runs the equivalent of:

```bash
npx auth@latest generate --config src/lib/auth.ts --output src/lib/schema.ts --adapter drizzle --dialect postgresql --yes
```

If you prefer, you can run the `npx` command directly. Run it from the project root.

After generation, open `src/lib/schema.ts` and confirm it contains Drizzle table definitions for the Better Auth models:

- `user`
- `session`
- `account`
- `verification`

It should also include fields required by the enabled Better Auth plugins, including the Admin plugin's role and user-management fields. Do not continue if the file is still empty or only contains `export {};`.

**Note:** `npx auth generate` generates/refreshes the schema source file. It does not create tables in PostgreSQL and does not apply a migration.

## 4. Generate and apply the PostgreSQL migration

Once `src/lib/schema.ts` contains the generated Drizzle definitions, create a migration from the schema:

```bash
npm run db:generate
```

Drizzle Kit writes migration files into the `drizzle/` directory. Review the generated SQL before applying it, especially when using an existing database.

Apply the migration to the database specified by `DATABASE_URL`:

```bash
npm run db:migrate
```

These are two separate operations:

1. `npm run db:generate` creates migration SQL from the Drizzle schema.
2. `npm run db:migrate` executes pending migrations against PostgreSQL.

Do not run `db:migrate` before generating the initial migration. Do not point the app and Drizzle Kit at different databases.

### Verify that the tables exist

Connect to the same PostgreSQL database from `DATABASE_URL` and execute:

```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;
```

You should see the Better Auth tables, including `user`, `session`, `account` and `verification`. If you use a non-default PostgreSQL schema, check that schema instead and ensure your Drizzle configuration and database connection are aligned.

### If you still see “Drizzle schema mismatch”

The error means Better Auth cannot find one or more expected tables in the database/schema it is connected to. Check the following:

1. `src/lib/schema.ts` contains generated table definitions, not the original placeholder.
2. `npm run db:generate` completed and created migration files under `drizzle/`.
3. `npm run db:migrate` completed successfully without SQL errors.
4. `DATABASE_URL` points to the same PostgreSQL database for both the app and Drizzle Kit.
5. The tables exist in the schema used by the connection (commonly `public`).
6. Restart the development server after changing environment variables or schema files.

Do not manually create only the missing tables or delete existing database tables to silence the error. If this is an existing database, inspect the migration SQL and take a backup before making schema changes.

## 5. Configure email delivery with Resend

Set these values in `.env.local`:

```env
RESEND_API_KEY="re_..."
EMAIL_FROM="Your App <auth@yourdomain.com>"
```

Verify the sender domain in Resend before production use. During local development, when `RESEND_API_KEY` is not configured, the email helper prints the verification/reset URL to the server terminal. This development fallback is not suitable for production; configure Resend before deploying.

## 6. Configure OAuth providers (optional)

Create an OAuth application with each provider you want to enable. Add the callback URL for your local or production app to the provider's developer console.

| Provider | Environment variables | Callback URL path |
|---|---|---|
| Google | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | `/api/auth/callback/google` |
| GitHub | `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | `/api/auth/callback/github` |
| Facebook | `FACEBOOK_CLIENT_ID`, `FACEBOOK_CLIENT_SECRET` | `/api/auth/callback/facebook` |
| LinkedIn | `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET` | `/api/auth/callback/linkedin` |
| X (Twitter) | `X_CLIENT_ID`, `X_CLIENT_SECRET` | `/api/auth/callback/twitter` |

For local development, the full callback URL uses `http://localhost:3000` as its origin. For production, use your HTTPS domain. A provider is enabled only when its required credentials are configured. Provider products, scopes, review requirements and email permissions can change; verify the current settings in each provider console.

## 7. Run the application

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Register an account, complete email verification using the development URL printed in the terminal or the email delivered by Resend, and sign in.

## 8. Create an administrator

After the database migration has been applied, start the app and register the account that should become the administrator. Then promote the registered account using the Better Auth CLI:

```bash
npx auth@latest create-admin --email admin@example.com --name "Site Admin" --role admin
```

Replace the email and name with the account's actual details. Follow any CLI prompts. Do not allow public registration to assign privileged roles. Keep administrator provisioning restricted to trusted operators.

## 9. Build and run in production

```bash
npm run build
npm run start
```

The Next.js production build is configured to allow build-time route collection without opening a PostgreSQL connection. This does **not** mean the application can run without a database: before starting the production server, set a valid `DATABASE_URL`, `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` in the deployment environment. Database-backed authentication and dashboard requests require a reachable PostgreSQL database with the migrations already applied.

For deployment, apply pending migrations as a controlled deployment step before routing traffic to the new application version. Back up the database before production migrations.

## Available npm scripts

| Command | Description |
|---|---|
| `npm install` | Install project dependencies |
| `npm run dev` | Start the local development server |
| `npm run build` | Create the production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run auth:generate` | Generate the Better Auth Drizzle schema file |
| `npm run db:generate` | Generate Drizzle SQL migration files |
| `npm run db:migrate` | Apply pending Drizzle migrations to PostgreSQL |

## Application routes

| Route | Purpose | Access |
|---|---|---|
| `/login` | Email/password and social sign-in | Public |
| `/register` | Create an account | Public |
| `/forgot-password` | Request a password reset link | Public |
| `/reset-password?token=...` | Set a new password | Valid reset token required |
| `/verify-email` | Email verification instructions | Public |
| `/dashboard` | User dashboard | Authenticated |
| `/users` | User directory, role and account status management | Admin role |
| `/roles` | Roles and permissions overview | Authenticated |
| `/settings` | Provider and service configuration guide | Authenticated |
| `/api/auth/[...all]` | Better Auth API endpoints | Auth handlers |
| `/api/me` | Example protected API endpoint | Authenticated |

The dashboard layout checks the user's session server-side. The Better Auth Admin plugin separately authorizes user-management operations; a normal signed-in user must not be able to perform admin actions.

## Default roles

| Role | Intended access |
|---|---|
| `user` | Standard application access |
| `manager` | Read users/sessions and read/update project resources |
| `admin` | User and session administration |
| `superadmin` | Elevated administration and impersonation permissions |

The sample `project` permission resource is illustrative. Replace it with your application's real resources and actions in `src/lib/permissions.ts`. Always enforce permissions on the server for sensitive operations.

## Production security checklist

- Use HTTPS and set the production `BETTER_AUTH_URL` correctly.
- Use a unique, high-entropy `BETTER_AUTH_SECRET`; never expose secrets to client-side code.
- Configure exact OAuth callback URLs and test each enabled provider.
- Verify the Resend sender domain and test verification and password-reset emails.
- Apply database migrations through a controlled deployment process and back up PostgreSQL.
- Add rate limiting and abuse protection to sign-in, sign-up and password-reset endpoints.
- Configure allowed origins, secure cookie settings, logging and monitoring for your hosting environment.
- Review each OAuth provider's email verification behavior before trusting an email identity.
- Test account recovery, role escalation, protected APIs and admin actions.

## License

MIT — free to use, modify and distribute. See [LICENSE](./LICENSE).

## DevUtilityKits

Explore more free online developer utilities and tools:

- **DevUtilityKits Website:** https://devutilitykits.com/
- **Browse Developer Tools:** https://devutilitykits.com/tools

## Contributing

Contributions and suggestions are welcome. Fork the repository, create a feature branch, make changes, and submit a pull request. Keep components reusable and responsive.

Made for developers by **DevUtilityKits** · https://devutilitykits.com/
