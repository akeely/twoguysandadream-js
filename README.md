# twoguysandadream-js

Frontend for Two Guys and a Dream.

## Stack (modernized)

- React 16 (existing app code preserved)
- Vite (replaces `react-scripts`)
- Redux + react-router v4 (existing behavior preserved)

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

- This modernization updates the toolchain/build system while keeping runtime behavior and routes the same.
- The project currently contains no Node runtime in this environment snapshot, so dependency install/build was not executed here.
