# twoguysandadream-js

Frontend for Two Guys and a Dream.

## Stack (modernized)

- React 18
- Vite 6
- Redux 5 + React Redux 9 + redux-thunk 3
- React Router 6 (client-side routing)
- Custom lightweight UI styling (replaced Bootstrap 3 / React-Bootstrap UI components)
- Lightweight in-app table component (replaced `react-bootstrap-table`)

## Local development

1. Install dependencies:
   - `npm install` (or `yarn install`)
2. Start dev server:
   - `npm run dev`

The app runs on `http://localhost:3000` by default.

## Environment

The frontend reads the backend base URL from `REACT_APP_SERVER` (legacy name preserved) or `VITE_API_SERVER`.

Examples:
- `.env.local`: `REACT_APP_SERVER=http://localhost`
- `.env.production`: `REACT_APP_SERVER=http://your-api-host`

## Build

- `npm run build`

Build output is written to `build/` (kept for existing deploy flow compatibility).

## Deployment (legacy flow)

 - Update `.env.production` to point to the current EC2 instance (must include `http://`!!).
 - Run `npm run build` to build the new version
 - Copy to S3: `aws-shell`, then `s3 sync build/static s3://tgaad-js/static`
 - ssh into the EC2 instance and update the hashes in `config/application.yml`

## Notes

- This pass intentionally makes larger UI/UX changes (new layout/styling/nav) while preserving core app behavior and routes.
- Legacy table dependency and Bootstrap UI stack were removed in favor of simpler local components/CSS.

## API base URL config

- Preferred: `VITE_API_BASE_URL` (or `REACT_APP_API_BASE_URL`) e.g. `http://localhost:8080`
- Legacy supported: `REACT_APP_SERVER` / `VITE_API_SERVER` host-only values (e.g. `http://localhost`); `:8080` is appended automatically
- Vite dev proxy: `/api` -> `VITE_DEV_API_TARGET` (default `http://localhost:8080`)

## API port behavior

- If `VITE_API_BASE_URL` / `REACT_APP_API_BASE_URL` is set, it is used as-is (recommended; include port there if needed).
- If using legacy `REACT_APP_SERVER` / `VITE_API_SERVER` host-only values, the app appends `:8080` by default for backward compatibility.
- To disable port appending for legacy host-only config (e.g. production behind standard HTTPS port), set `VITE_API_PORT=none` (or `REACT_APP_API_PORT=none`).
- You can also set an explicit port override with `VITE_API_PORT=8443`.
