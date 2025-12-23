Development setup

1. Install dependencies
   `npm install`
2. Set up Husky hooks (after deps are installed):
   `npm run prepare`
3. Lint and format:
   `npm run lint`
   `npm run format`

4. Bundle analysis:
   `npm run analyze` (generates `dist/stats.html` with bundle visualizer)

Notes:
- Keep secrets out of client code. Use `.env.local` for local values and add sensitive keys to your CI or hosting platform secrets (e.g., GitHub Secrets, Vercel env vars).
- Run `npm run typecheck` to verify TypeScript type correctness.
- After adding or updating dev deps, run `npm run prepare` to ensure Husky hooks are installed.
