# twoguysandadream-js

Frontend for Two Guys and a Dream.

## Stack (modernized)

- React 18
- Vite
- Redux 4 + React Redux 8
- React Router 5 (client-side routing)
- Bootstrap 3 / React-Bootstrap 0.32 (existing UI shell retained)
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

- Routing/state stack was modernized (React 18, Router 5, Redux 4/React-Redux 8).
- `react-bootstrap-table` was replaced with a small local table component to support filtering/sorting/pagination on the Add Player and Draft Results pages with less legacy dependency surface.
- `npm install` may still show some deprecation warnings from older UI/transitive dependencies, but the app no longer depends on the deprecated router glue or `react-bootstrap-table`.
