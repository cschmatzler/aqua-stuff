# Aqua Stuff

A TanStack Start app for tracking aquarium water parameters.

## Features

- shared-password login page
- readings stored in Cloudflare D1
- quick entry form for:
  - temperature (°C)
  - pH
  - GH (dGH)
  - KH (dKH)
  - ammonia (ppm)
  - nitrite (ppm)
  - nitrate (ppm)
  - phosphate (ppm)
  - TDS (ppm)
  - notes
- dashboard with trend charts and a readings table
- deployable to Cloudflare Workers

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a D1 database:

   ```bash
   npx wrangler d1 create aqua-stuff-db
   ```

3. Copy the returned database IDs into `wrangler.jsonc`.

4. Create `.dev.vars` with your secrets:

   ```bash
   AQUA_PASSWORD=your-password-here
   SESSION_SECRET=replace-this-with-a-long-random-string
   ```

5. Apply the local migration:

   ```bash
   npm run db:migrate:local
   ```

6. Start the app:

   ```bash
   npm run dev
   ```

## Deploying

1. Set production secrets:

   ```bash
   npx wrangler secret put AQUA_PASSWORD
   npx wrangler secret put SESSION_SECRET
   ```

2. Apply the production migration:

   ```bash
   npm run db:migrate:remote
   ```

3. Deploy:

   ```bash
   npm run deploy
   ```

## Validation

```bash
npm run test
npm run build
```
