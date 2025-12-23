Deployment options

Docker (recommended for custom hosts):

1. Build image locally:
   `docker build -t vernah:latest .`
2. Run container:
   `docker run -p 8080:80 vernah:latest`

Vercel:
- Connect your GitHub repo and configure build command `npm run build` and output directory `dist`.
- Add any server-side secrets (e.g., `GEMINI_API_KEY`) in the Vercel dashboard as environment variables.

Netlify:
- Push repo and use build command `npm run build` and publish directory `dist`.
- Add `netlify.toml` (included) for headers and redirects and set secrets in Netlify site settings.

CI/CD:
- The included GitHub Actions workflow performs build, typecheck, lint, and tests on push/PR.
- Configure repository secrets (e.g., `GEMINI_API_KEY`) in GitHub Settings > Secrets.

Notes:
- Keep sensitive keys out of client code. Use a backend proxy or serverless functions for secret-based API calls.
- For static hosting, ensure `index.html` is used for client-side routing (already configured in `nginx.conf` and `netlify.toml`).
