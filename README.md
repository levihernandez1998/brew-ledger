# BrewLedger — Superadmin Console (Feature-First DDD)

Superadmin login, dashboard, and native Android camera capture wrapped with Capacitor, backed by PostgreSQL, Supabase Auth, Row Level Security (RLS), and Supabase Edge Functions.

Both frontend (`src/`) and backend (`supabase/functions/`) follow **Feature-First Domain-Driven Design (DDD)** organized around four bounded contexts: `auth`, `profiles`, `permissions`, and `dashboard`.

## Architecture

### Frontend (`src/`)
- `src/app/`: Composition root (`container.ts`, `App.tsx`)
- `src/shared/`: Shared kernel (`domain/camera.ts`, `application/capturePhoto.ts`, `infrastructure/supabaseClient.ts`, `infrastructure/capacitorCameraAdapter.ts`, `infrastructure/platform.ts`, `ui/MetricCard.tsx`)
- `src/features/<feature>/`:
  - `domain/` — Pure entities, value rules, domain policies, and repository/port interfaces
  - `application/` — Feature use cases orchestrating domain rules and ports
  - `infrastructure/` — Adapters for Supabase Auth and Edge Functions
  - `presentation/` — React hooks and UI components
  - Features: `auth`, `profiles`, `permissions`, `dashboard`

### Backend (`supabase/functions/`)
- `supabase/functions/_shared/`: Cross-cutting domain errors (`domain/errors.ts`), audit actions (`domain/audit.ts`), and HTTP/Supabase infrastructure (`infrastructure/http.ts`, `cors.ts`, `supabaseClients.ts`)
- `supabase/functions/_features/<feature>/`:
  - `domain/` — Pure domain types, policies, hierarchical permission evaluator, and repository ports
  - `application/` — Use cases (`loginWithUsernameUseCase`, `authorizeSuperadmin`, `createProfileUseCase`, `updateProfileUseCase`, `setProfileStatusUseCase`, `deleteProfileUseCase`, `getPermissionMatrixUseCase`, `createRoleUseCase`, `createModuleUseCase`, `deleteModuleUseCase`, `upsertRolePermissionUseCase`, `getAdminOverviewUseCase`)
  - `infrastructure/` — PostgreSQL / Supabase adapters
  - Features: `auth`, `profiles`, `permissions`, `dashboard`
- HTTP entrypoints: `auth-login`, `admin-overview`, `manage-profile`, `manage-permissions`

## 1. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your Supabase URL and anon key:

```bash
cp .env.example .env
```

## 2. Set Up PostgreSQL, Auth & Edge Functions

1. Apply all migrations in `supabase/migrations/` (ordered `0001` through `0007`) via Supabase CLI (`supabase db push` / `supabase db reset`) or SQL Editor.
2. Run the per-table seeders in `supabase/seeders/` (`01_roles_seeder.sql` through `04_profiles_seeder.sql`; configured automatically via `[db.seed]` in `supabase/config.toml`). This creates the initial superadmin account (`username: superadmin`).
3. Deploy the Edge Functions:

```bash
supabase functions deploy auth-login
supabase functions deploy admin-overview
supabase functions deploy manage-profile
supabase functions deploy manage-permissions
```

> Ensure `capacitor://localhost` and `http://localhost` are listed under **Authentication -> URL Configuration -> Redirect URLs**.

## 3. Run Locally & Build Android `.apk`

```bash
npm install
npm run dev
npm run android:sync
```

To compile the installable `.apk` (requires **JDK 17+** and **Android SDK / Android Studio**):

- **Android Studio**: `npm run android:open` -> **Build -> Build Bundle(s) / APK(s) -> Build APK(s)**
- **Gradle CLI**: `cd android && ./gradlew assembleDebug` (outputs `android/app/build/outputs/apk/debug/app-debug.apk`)
