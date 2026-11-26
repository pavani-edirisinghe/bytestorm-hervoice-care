# HerVoice Care

Accessible, consent-driven healthcare communication platform supporting Deaf and hard-of-hearing women across Sri Lanka in **English (`en`)**, **Sinhala (`si`)**, and **Tamil (`ta`)**.

## Monorepo Architecture

HerVoice Care is organized as an **npm workspaces** monorepo with clear boundaries between Patient Mobile, Doctor/Clinic Admin Web, the NestJS backend, and genuinely shared utilities:

| Workspace | Package Name | Purpose & Target Runtime | Default Local URL |
| :--- | :--- | :--- | :--- |
| `mobile/` | `hervoice-care-mobile` | **Patient Mobile App** (React + TypeScript + Vite + Capacitor Android). Launches directly onto Welcome onboarding; zero Doctor or Clinic Admin routes bundled. | `http://localhost:5174` / Android Emulator |
| `frontend/` | `hervoice-care-web` | **Doctor Web & Clinic Admin Portal** (React + TypeScript + Vite). Clinician workflow, QR Visit Pass scanner, Private Moment alerts, consultation tools, and Clinic Admin onboarding. | `http://localhost:5173` |
| `backend/` | `hervoice-care-backend` | **NestJS API + WebSocket Gateway + PostgreSQL + Prisma**. Authentication, RBAC, patient-controlled sharing permissions, consultation workflows, and audit logs. | `http://localhost:4000/api/v1` |
| `packages/shared/` | `@hervoice/shared` | Shared TypeScript API/domain types, CSRF-aware HTTP client, consultation WebSocket hook, language conversion helpers, validation/QR URL builders, and shared `common` + `clinicalReviewGlossary` i18n bundles. | Built via TS (`noEmit`) |

## Prerequisites

- **Node.js 20+** and **npm 10+**
- **PostgreSQL 16** (via Docker Compose in `backend/docker-compose.yml` or local Postgres)
- For Android Emulator workflow (`mobile/android/`): **Android Studio**, **JDK 21**, Android SDK Platform 36, and an AVD (e.g. `Pixel_6`).

## Environment Setup

Copy each workspace's `.env.example` to `.env` before running locally:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
cp mobile/.env.example mobile/.env
```

Key frontend/mobile environment variables:
- `frontend/.env`:
  - `VITE_API_URL=http://localhost:4000/api/v1`
  - `VITE_MOBILE_WEB_URL=http://localhost:5174` (external browser preview link to Patient Mobile)
- `mobile/.env`:
  - `VITE_API_URL=http://localhost:4000/api/v1`
  - `VITE_DOCTOR_WEB_URL=http://localhost:5173` (used inside QR Visit Pass URLs so even Android emulator patients generate web-scannable `/doctor/scan-code?t=...` links)

## Installation & Database Bootstrapping

From the repository root (`D:\Artemia\bytestorm-hervoice-care`):

```bash
npm install
cd backend
docker compose up -d
npx prisma generate
npx prisma migrate deploy
npm run prisma:seed
```

## Running the Applications Locally

Run each workspace independently from the repository root:

```bash
# Terminal 1 — NestJS Backend (:4000)
npm run dev:backend

# Terminal 2 — Doctor & Clinic Admin Web (:5173)
npm run dev:web

# Terminal 3 — Patient Mobile Web Preview (:5174)
npm run dev:mobile
```

## Running Patient Mobile in Android Studio Emulator

`mobile/android/` contains the Capacitor Android project configured for **HerVoice Care** (`com.bytestorm.hervoicecare`):

1. Build Patient Mobile and sync Capacitor Android plugins & web assets:
   ```bash
   npm run cap:sync
   ```
2. Start an Android Emulator (e.g. `Pixel_6`) and reverse port `4000` so `http://localhost:4000` inside the emulator reaches the host NestJS backend over a same-site origin (preserving `HttpOnly`, `SameSite=Lax`, and `X-CSRF-Token` protections):
   ```bash
   adb reverse tcp:4000 tcp:4000
   ```
3. Install debug build directly or open in Android Studio:
   ```bash
   cd mobile/android
   ./gradlew installDebug
   # Or launch Android Studio:
   npm run cap:open
   ```

> **Note:** Cleartext HTTP to localhost is strictly confined to debug builds (`mobile/capacitor.config.ts` and `mobile/android/app/src/debug/res/xml/network_security_config.xml`). Production builds enforce `https` scheme.

## Build, Test & End-to-End Verification

Root npm workspace scripts:

```bash
# Build & typecheck shared, mobile, frontend, and backend
npm run build

# Run unit & i18n parity tests across backend, frontend, and mobile
npm test

# Run full headless Chrome multi-session E2E workflow (Clinic Admin -> Doctor -> Patient Mobile)
npm run test:e2e
```

## Security & Clinical Safety Guarantees Preserved

- **Session Security:** `HttpOnly` cookie sessions (`hervoice_sid`), `SameSite=Lax`, and double-submit CSRF tokens (`hervoice_csrf` + `X-CSRF-Token`).
- **Role & App Isolation:** Patient Mobile (`mobile/`) excludes all Doctor/Clinic Admin routes and bundles; Doctor/Admin Web (`frontend/`) excludes Patient routes; Backend enforces strict RBAC and clinic scoping on all endpoints and WebSockets.
- **Encryption & Privacy:** Patient Private Notes and sensitive consultation notes are encrypted at rest with AES-256-GCM; Private Notes and Safety Check responses are never included in Doctor Approved Summaries.
- **Patient-Controlled Sharing & Closure:** Timed/granular section sharing (`Basics`, `Symptoms`, `Medicines`, `History`), single-use QR Visit Passes (`Doctor Web /doctor/scan-code?t=...`), and automatic sharing revocation on consultation closure.
- **Clinical Disclaimer:** Visual `YES / WAIT / STOP` exam communication aids and Show-Me comprehension checks explicitly state that they are communication aids only and do not constitute legally or clinically sufficient informed medical consent.
