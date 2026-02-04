# Implementation Plan - Fix S3 Credentials & API Path

## Problem Analysis
1.  **S3 Error**: "Resolved credential object is not valid". This confirms `AWS_ACCESS_KEY_ID` or `AWS_SECRET_ACCESS_KEY` is missing in Render.
2.  **API Path Error**: `POST /api/api/auth/login 404`. This confirms the frontend is requesting `.../api/api`.
    *   `AuthContext.jsx` uses: `${VITE_API_URL}/auth/login`
    *   If `VITE_API_URL` is `.../api`, path is `.../api/auth/login` (Correct).
    *   If `VITE_API_URL` is `.../api/api` (as seen in `client/.env`), path is `.../api/api/auth/login` (Incorrect).
    *   **Conclusion**: The user likely set `VITE_API_URL` in Vercel to allow for `.../api/api` OR deployed the version where I accidentally set `.env` to `.../api/api`.

## Proposed Changes

### 1. Fix Client `.env` (Local)
-   Change `VITE_API_URL=http://localhost:5000/api/api` back to `VITE_API_URL=http://localhost:5000/api`.

### 2. Update `server/services/s3.service.js`
-   Add explicit console warning if credentials are missing upon startup. This helps debugging in Render logs.

### 3. User Instructions
-   User MUST verify Vercel Environment Variable: `VITE_API_URL` should not have trailing `/api` if not needed, or ensure code matches.
    *   Standard: `VITE_API_URL` = `https://.../api`
    *   Code: `${VITE_API_URL}/auth/login` -> `https://.../api/auth/login`
-   User MUST verify Render Environment Variables for S3.

## Files to Modify

#### [MODIFY] [client/.env](file:///c:/Users/Vedant%20Hundare/OneDrive/Desktop/project-del/client/.env)
-   Fix `VITE_API_URL`.

#### [MODIFY] [s3.service.js](file:///c:/Users/Vedant%20Hundare/OneDrive/Desktop/project-del/server/services/s3.service.js)
-   Add startup check/log for credentials.

## Verification
-   Double check `AuthContext` logic (it appends `/auth/login`, correct).
-   Double check `SkodaAuditor` files (they append `/skoda-auditor/...`, correct).
